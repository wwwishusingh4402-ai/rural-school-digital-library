const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const multer = require('multer');

// Path to mock books file
const booksFilePath = path.join(__dirname, 'data', 'books.json');
const studentProgressFilePath = path.join(__dirname, 'data', 'student_progress.json');

// Connect to MongoDB if MONGO_URI is present, otherwise fallback to mock JSON
let isUsingMongoDB = false;
let gfsBucket = null;
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/rural_library';

mongoose.connect(mongoURI)
  .then(() => {
    console.log('Successfully connected to MongoDB.');
    isUsingMongoDB = true;
  })
  .catch((err) => {
    console.warn('MongoDB connection failed. Falling back to local JSON database.', err.message);
  });

mongoose.connection.on('open', () => {
  try {
    gfsBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'uploads'
    });
    console.log('GridFS Bucket initialized successfully.');
  } catch (err) {
    console.error('GridFS Bucket initialization error:', err.message);
  }
});

// Book Schema
const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  language: { type: String, required: true },
  coverImage: { type: String },
  content: { type: String, required: true },
  borrowedCount: { type: Number, default: 0 },
  readCount: { type: Number, default: 0 },
  available: { type: Boolean, default: true },
  fileId: { type: String },
  fileName: { type: String },
  fileType: { type: String },
  fileSize: { type: Number },
  fileUrl: { type: String },
  allowedGrades: { type: [String], default: ['All'] },
  allowedGroups: { type: [String], default: ['All'] }
}, { timestamps: true });

const Book = mongoose.models.Book || mongoose.model('Book', bookSchema);

// Student Progress Schema
const studentProgressSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  class: { type: String, required: true },
  bookId: { type: String, required: true },
  bookTitle: { type: String, required: true },
  pagesRead: { type: Number, default: 0 },
  totalPages: { type: Number, default: 1 },
  completionPercentage: { type: Number, default: 0 },
  minutesSpent: { type: Number, default: 0 },
  lastReadDate: { type: String, required: true },
  status: { type: String, default: 'In Progress' }
}, { timestamps: true });

const StudentProgress = mongoose.models.StudentProgress || mongoose.model('StudentProgress', studentProgressSchema);

// Helper to get student progress (from DB or File)
async function getStudentProgressFromStorage() {
  if (isUsingMongoDB) {
    try {
      const records = await StudentProgress.find({});
      if (records && records.length > 0) {
        return records;
      }
    } catch (e) {
      console.error('Failed to fetch student progress from MongoDB, reading local JSON', e);
    }
  }
  try {
    const rawData = fs.readFileSync(studentProgressFilePath, 'utf8');
    return JSON.parse(rawData);
  } catch (error) {
    console.error('Error reading student progress from file:', error);
    return [];
  }
}

// Helper to get books (from DB or File)
async function getBooksFromStorage() {
  if (isUsingMongoDB) {
    try {
      const books = await Book.find({});
      if (books && books.length > 0) {
        return books;
      }
    } catch (e) {
      console.error('Failed to fetch from MongoDB, reading local JSON', e);
    }
  }
  // Fallback to JSON
  try {
    const rawData = fs.readFileSync(booksFilePath, 'utf8');
    return JSON.parse(rawData);
  } catch (error) {
    console.error('Error reading books from file:', error);
    return [];
  }
}

// Helper to parse permission array values
function parseArray(val) {
  if (!val) return ['All'];
  if (Array.isArray(val)) return val.length > 0 ? val : ['All'];
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.length > 0 ? parsed : ['All'];
    } catch (e) {}
    const split = val.split(',').map(s => s.trim()).filter(Boolean);
    return split.length > 0 ? split : ['All'];
  }
  return ['All'];
}

// Helper to check if a user has access to a book based on grade, group, and role
function checkBookAccess(book, userGrade, userGroup, userRole) {
  if (userRole === 'teacher' || userRole === 'librarian') {
    return true;
  }
  const grades = Array.isArray(book.allowedGrades) && book.allowedGrades.length > 0 ? book.allowedGrades : ['All'];
  const groups = Array.isArray(book.allowedGroups) && book.allowedGroups.length > 0 ? book.allowedGroups : ['All'];

  const gradeMatches = !userGrade || userGrade === 'All' || grades.includes('All') || grades.includes(userGrade);
  const groupMatches = !userGroup || userGroup === 'All' || groups.includes('All') || groups.includes(userGroup);

  return gradeMatches && groupMatches;
}

// Helper to save book (to DB or File)
async function saveBookToStorage(bookData) {
  const allowedGrades = parseArray(bookData.allowedGrades);
  const allowedGroups = parseArray(bookData.allowedGroups);

  if (isUsingMongoDB) {
    const newBook = new Book({
      ...bookData,
      allowedGrades,
      allowedGroups
    });
    return await newBook.save();
  } else {
    const books = await getBooksFromStorage();
    const newBook = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...bookData,
      borrowedCount: 0,
      readCount: 0,
      available: true,
      allowedGrades,
      allowedGroups
    };
    books.push(newBook);
    fs.writeFileSync(booksFilePath, JSON.stringify(books, null, 2), 'utf8');
    return newBook;
  }
}

// NLP dictionary for offline-capable explanations
const nlpDictionary = {
  // English words
  'solar': {
    definition: 'Relating to or determined by the Sun, its rays, or energy derived from it.',
    context: 'Astronomy / Energy',
    translation: 'सौर (Solar) - सूर्य से संबंधित या सूर्य की ऊर्जा।'
  },
  'solar system': {
    definition: 'The collection of eight planets and their moons in orbit round the sun, together with smaller bodies in the form of asteroids, meteoroids, and comets.',
    context: 'Astronomy',
    translation: 'सौर मंडल (Saur Mandal) - सूर्य और उसके चारों ओर घूमने वाले ग्रहों का समूह।'
  },
  'sun': {
    definition: 'The star at the center of our solar system that provides light and heat to Earth.',
    context: 'Astronomy',
    translation: 'सूर्य (Sun) - हमारे सौर मंडल का केंद्रीय तारा जो प्रकाश और ऊर्जा देता है।'
  },
  'earth': {
    definition: 'The third planet from the Sun and the only astronomical object known to harbor life.',
    context: 'Geography / Science',
    translation: 'पृथ्वी (Earth) - हमारा ग्रह जहाँ जीवन संभव है।'
  },
  'mars': {
    definition: 'The fourth planet from the Sun, known as the Red Planet due to iron-rich soil.',
    context: 'Astronomy',
    translation: 'मंगल ग्रह (Mars) - सौर मंडल का लाल ग्रह।'
  },
  'jupiter': {
    definition: 'The fifth planet from the Sun and the largest in the Solar System, famous for its Great Red Spot.',
    context: 'Astronomy',
    translation: 'बृहस्पति (Jupiter) - सौर मंडल का सबसे बड़ा ग्रह।'
  },
  'saturn': {
    definition: 'The sixth planet from the Sun, famous for its extensive and beautiful ring system.',
    context: 'Astronomy',
    translation: 'शनि (Saturn) - छल्लों वाला ग्रह।'
  },
  'himalayas': {
    definition: 'The highest mountain range on Earth, stretching across five South Asian countries.',
    context: 'Geography',
    translation: 'हिमालय (Himalayas) - विश्व की सबसे ऊँची पर्वत श्रृंखला।'
  },
  'water': {
    definition: 'A clear liquid chemical compound essential for plants, animals, and human survival.',
    context: 'Science / Earth Science',
    translation: 'जल / पानी (Water) - जीवन के लिए अति आवश्यक तरल पदार्थ।'
  },
  'plant': {
    definition: 'A living organism that synthesizes food using sunlight, water, and carbon dioxide.',
    context: 'Biology',
    translation: 'पौधा (Plant) - प्रकाश संश्लेषण द्वारा भोजन बनाने वाला जीव।'
  },
  'trees': {
    definition: 'Large perennial plants with a trunk, branches, and leaves that absorb carbon dioxide.',
    context: 'Botany / Nature',
    translation: 'वृक्ष / पेड़ (Trees) - पर्यावरण को शुद्ध रखने वाले बड़े पौधे।'
  },
  'photosynthesis': {
    definition: 'The process by which green plants and some other organisms use sunlight to synthesize nutrients from carbon dioxide and water.',
    context: 'Biology',
    translation: 'प्रकाश संश्लेषण (Prakash Sanshleshan) - पौधों द्वारा सूर्य के प्रकाश से भोजन बनाने की प्रक्रिया।'
  },
  'chlorophyll': {
    definition: 'A green pigment, present in all green plants, responsible for the absorption of light to provide energy for photosynthesis.',
    context: 'Biology',
    translation: 'पर्णहरित (Chlorophyll) - पत्तों का हरा रंग जो भोजन बनाने में मदद करता है।'
  },
  'satyagraha': {
    definition: 'A policy of passive political resistance, advocated by Mahatma Gandhi against British rule in India.',
    context: 'History',
    translation: 'सत्याग्रह (Satyagraha) - सत्य और अहिंसा के मार्ग पर चलकर अन्याय का शांतिपूर्ण विरोध।'
  },
  'ahimsa': {
    definition: 'The principle of non-violence toward all living things, key in Indian religions and Gandhi\'s philosophy.',
    context: 'Philosophy / History',
    translation: 'अहिंसा (Ahimsa) - किसी भी जीव को मन, वचन या कर्म से नुकसान न पहुँचाना।'
  },
  'democracy': {
    definition: 'A system of government by the whole population or all the eligible members of a state, typically through elected representatives.',
    context: 'Civics',
    translation: 'लोकतंत्र (Loktantra) - जनता का, जनता द्वारा, और जनता के लिए शासन।'
  },
  'equation': {
    definition: 'A mathematical statement showing that two expressions are equal, usually containing variables.',
    context: 'Mathematics',
    translation: 'समीकरण (Sameekaran) - एक गणितीय कथन जिसमें दो पक्षों को बराबर दर्शाया जाता है।'
  },
  'algebra': {
    definition: 'The part of mathematics in which letters and other general symbols are used to represent numbers and quantities in formulae and equations.',
    context: 'Mathematics',
    translation: 'बीजगणित (Beejganit) - गणित की वह शाखा जिसमें अक्षरों का उपयोग संख्याओं को दर्शाने के लिए किया जाता है।'
  },
  'asteroid': {
    definition: 'A small rocky body orbiting the sun, large numbers of these are found between the orbits of Mars and Jupiter.',
    context: 'Astronomy',
    translation: 'क्षुद्रग्रह (Asteroid) - सूर्य की परिक्रमा करने वाले छोटे चट्टानी पिंड।'
  },
  'oxygen': {
    definition: 'A colorless, odorless reactive gas, the chemical element of atomic number 8 and the life-supporting component of the air.',
    context: 'Chemistry / Biology',
    translation: 'ऑक्सीजन (Oxygen) - एक गैस जो जीवन के लिए आवश्यक है और जिसे हम सांस लेते समय अंदर खींचते हैं।'
  },
  // Hindi words
  'सिंह': {
    definition: 'शेर, जंगल का राजा जो एक मांसाहारी शक्तिशाली पशु है।',
    context: 'Literature / Fauna',
    translation: 'Lion - A large wild cat that is the king of the forest.'
  },
  'बुद्धि बल': {
    definition: 'बुद्धि की शक्ति, जो शारीरिक शक्ति से श्रेष्ठ मानी जाती है।',
    context: 'Moral / Philosophy',
    translation: 'Intellectual Strength - Wisdom or mental strength which is superior to physical power.'
  },
  'परछाईं': {
    definition: 'किसी वस्तु या व्यक्ति के द्वारा प्रकाश का मार्ग रोके जाने पर बनने वाली काली आकृति।',
    context: 'Physics / Common',
    translation: 'Shadow - A dark shape produced by a body coming between rays of light and a surface.'
  }
};

// API: Get books (with optional grade/group permission filtering for students)
app.get('/api/books', async (req, res) => {
  try {
    const books = await getBooksFromStorage();
    const { userGrade, grade, userGroup, group, userRole, role } = req.query;
    const currentGrade = userGrade || grade;
    const currentGroup = userGroup || group;
    const currentRole = userRole || role;

    if (currentRole === 'teacher' || currentRole === 'librarian' || (!currentGrade && !currentGroup)) {
      return res.json(books);
    }

    const filteredBooks = books.filter(b => checkBookAccess(b, currentGrade, currentGroup, currentRole));
    res.json(filteredBooks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve books' });
  }
});

// API: Expose popularity API endpoint (Story 8: popular books based on borrow/read counts)
app.get('/api/books/popular', async (req, res) => {
  try {
    const books = await getBooksFromStorage();
    const limit = req.query.limit || req.query.top ? parseInt(req.query.limit || req.query.top, 10) : null;
    
    // Calculate popularity score (borrowedCount + readCount) and sort descending
    const sortedBooks = books.map(b => {
      const bObj = b.toObject ? b.toObject() : { ...b };
      const borrowed = bObj.borrowedCount || 0;
      const read = bObj.readCount || 0;
      return {
        ...bObj,
        borrowedCount: borrowed,
        readCount: read,
        popularityScore: borrowed + read
      };
    }).sort((a, b) => b.popularityScore - a.popularityScore);

    const result = limit ? sortedBooks.slice(0, limit) : sortedBooks;
    res.json(result);
  } catch (error) {
    console.error('Popularity API error:', error);
    res.status(500).json({ error: 'Failed to retrieve popular books' });
  }
});

// Aliases for popularity endpoint
app.get('/api/popularity', async (req, res) => {
  req.url = '/api/books/popular';
  app._router.handle(req, res);
});

app.get('/api/books/popularity', async (req, res) => {
  req.url = '/api/books/popular';
  app._router.handle(req, res);
});

// API: Get single book by ID (with permission enforcement)
app.get('/api/books/:id', async (req, res) => {
  const { id } = req.params;
  const { userGrade, grade, userGroup, group, userRole, role } = req.query;
  const currentGrade = userGrade || grade;
  const currentGroup = userGroup || group;
  const currentRole = userRole || role;

  try {
    const books = await getBooksFromStorage();
    const book = books.find(b => (b._id && b._id.toString() === id) || (b.id && b.id.toString() === id));
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    if (!checkBookAccess(book, currentGrade, currentGroup, currentRole)) {
      return res.status(403).json({ error: 'Access denied: You do not have permission to view this restricted resource.' });
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve book' });
  }
});

// API: Set / Update Access Permissions for a Book (Story 10)
const handleUpdatePermissions = async (req, res) => {
  const { id } = req.params;
  const { allowedGrades, allowedGroups } = req.body;

  const parsedGrades = parseArray(allowedGrades);
  const parsedGroups = parseArray(allowedGroups);

  try {
    if (isUsingMongoDB) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid book ID format' });
      }
      const book = await Book.findById(id);
      if (!book) {
        return res.status(404).json({ error: 'Book not found' });
      }
      book.allowedGrades = parsedGrades;
      book.allowedGroups = parsedGroups;
      await book.save();
      return res.json({ message: 'Permissions updated successfully', book });
    } else {
      const books = await getBooksFromStorage();
      const bookIndex = books.findIndex(b => (b._id && b._id.toString() === id) || (b.id && b.id.toString() === id));
      if (bookIndex === -1) {
        return res.status(404).json({ error: 'Book not found' });
      }
      const book = books[bookIndex];
      book.allowedGrades = parsedGrades;
      book.allowedGroups = parsedGroups;
      books[bookIndex] = book;
      fs.writeFileSync(booksFilePath, JSON.stringify(books, null, 2), 'utf8');
      return res.json({ message: 'Permissions updated successfully', book });
    }
  } catch (error) {
    console.error('Update permissions error:', error);
    res.status(500).json({ error: 'Failed to update book permissions' });
  }
};

app.post('/api/books/:id/permissions', handleUpdatePermissions);
app.put('/api/books/:id/permissions', handleUpdatePermissions);

// API: Add a new book (Teacher / Librarian collection management)
app.post('/api/books', async (req, res) => {
  const { title, author, category, description, language, coverImage, content, allowedGrades, allowedGroups } = req.body;
  if (!title || !author || !category || !description || !language || !content) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const newBook = await saveBookToStorage({
      title, author, category, description, language, coverImage, content, allowedGrades, allowedGroups
    });
    res.status(201).json(newBook);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save book' });
  }
});

// Story 9: Configure Multer memory storage and file type validation
const uploadStorage = multer.memoryStorage();
const upload = multer({
  storage: uploadStorage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB file size limit
  },
  fileFilter: (req, file, cb) => {
    const fileName = file.originalname.toLowerCase();
    const mimeType = file.mimetype;

    const isPdf = fileName.endsWith('.pdf') || mimeType === 'application/pdf';
    const isEpub = fileName.endsWith('.epub') || mimeType === 'application/epub+zip' || mimeType === 'application/x-mobipocket-ebook';

    if (isPdf || isEpub) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF (.pdf) and EPUB (.epub) files are allowed.'), false);
    }
  }
});

// Story 9 API: Express endpoint to receive and store PDF/EPUB files in MongoDB/GridFS
const handleFileUpload = (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: 'File size exceeds limit. Maximum allowed size is 50MB.' });
        }
        return res.status(400).json({ error: `Upload error: ${err.message}` });
      }
      return res.status(400).json({ error: err.message || 'File upload failed.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Please select a PDF or EPUB file to upload.' });
    }

    const { title, author, language, category, description, allowedGrades, allowedGroups } = req.body;

    if (!title || !author || !language) {
      return res.status(400).json({ error: 'Metadata fields (title, author, language) are required.' });
    }

    const fileExt = path.extname(req.file.originalname).toLowerCase();
    const isPdf = fileExt === '.pdf' || req.file.mimetype === 'application/pdf';

    try {
      let savedFileId = null;
      let savedFileUrl = '';

      if (isUsingMongoDB && mongoose.connection.readyState === 1) {
        if (!gfsBucket) {
          gfsBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
            bucketName: 'uploads'
          });
        }

        const uploadStream = gfsBucket.openUploadStream(req.file.originalname, {
          contentType: req.file.mimetype,
          metadata: {
            title: title.trim(),
            author: author.trim(),
            language: language.trim(),
            category: category ? category.trim() : 'General',
            description: description ? description.trim() : ''
          }
        });

        await new Promise((resolve, reject) => {
          uploadStream.on('finish', () => resolve());
          uploadStream.on('error', (error) => reject(error));
          uploadStream.end(req.file.buffer);
        });

        savedFileId = uploadStream.id.toString();
        savedFileUrl = `/api/books/file/${savedFileId}`;
      } else {
        const uploadsDir = path.join(__dirname, 'data', 'uploads');
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        const safeName = `${Date.now()}-${req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
        const filePath = path.join(uploadsDir, safeName);
        fs.writeFileSync(filePath, req.file.buffer);

        savedFileId = safeName;
        savedFileUrl = `/api/books/file/${safeName}`;
      }

      const bookData = {
        title: title.trim(),
        author: author.trim(),
        language: language.trim(),
        category: category ? category.trim() : 'General',
        description: description ? description.trim() : `Digital resource: ${title.trim()}`,
        coverImage: isPdf
          ? 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80'
          : 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80',
        content: `[Digital Resource: ${title.trim()}]\n\nAuthor: ${author.trim()}\nLanguage: ${language.trim()}\nFile Format: ${fileExt.toUpperCase()}\nFile Size: ${(req.file.size / (1024 * 1024)).toFixed(2)} MB\n\nDigital File URL: ${savedFileUrl}\n\nDescription:\n${description || 'Educational resource uploaded for digital library.'}`,
        fileId: savedFileId,
        fileName: req.file.originalname,
        fileType: fileExt,
        fileSize: req.file.size,
        fileUrl: savedFileUrl,
        allowedGrades: parseArray(allowedGrades),
        allowedGroups: parseArray(allowedGroups)
      };

      const newBook = await saveBookToStorage(bookData);

      res.status(201).json({
        message: 'Digital book and file uploaded successfully!',
        book: newBook
      });
    } catch (saveError) {
      console.error('Error saving uploaded file:', saveError);
      res.status(500).json({ error: 'Failed to process and store uploaded file.' });
    }
  });
};

app.post('/api/books/upload', handleFileUpload);
app.post('/api/upload', handleFileUpload);

// Story 9 API: Download / Retrieve uploaded file from GridFS or local storage (Story 10 permission check)
const handleFileRetrieval = async (req, res) => {
  const { id } = req.params;
  const userGrade = req.query.userGrade || req.query.grade || req.headers['x-user-grade'];
  const userGroup = req.query.userGroup || req.query.group || req.headers['x-user-group'];
  const userRole = req.query.userRole || req.query.role || req.headers['x-user-role'];

  try {
    if (userGrade || userGroup) {
      const books = await getBooksFromStorage();
      const book = books.find(b => b.fileId === id || (b._id && b._id.toString() === id) || (b.id && b.id.toString() === id));
      if (book && !checkBookAccess(book, userGrade, userGroup, userRole)) {
        return res.status(403).json({ error: 'Access denied: You do not have permission to view this restricted digital resource.' });
      }
    }

    if (isUsingMongoDB && mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(id)) {
      if (!gfsBucket) {
        gfsBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
          bucketName: 'uploads'
        });
      }

      const files = await gfsBucket.find({ _id: new mongoose.Types.ObjectId(id) }).toArray();
      if (!files || files.length === 0) {
        return res.status(404).json({ error: 'File not found in GridFS' });
      }

      const fileDoc = files[0];
      res.set('Content-Type', fileDoc.contentType || 'application/octet-stream');
      res.set('Content-Disposition', `inline; filename="${fileDoc.filename}"`);

      const downloadStream = gfsBucket.openDownloadStream(new mongoose.Types.ObjectId(id));
      downloadStream.pipe(res);
    } else {
      const filePath = path.join(__dirname, 'data', 'uploads', id);
      if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
      } else {
        res.status(404).json({ error: 'File not found' });
      }
    }
  } catch (error) {
    console.error('Error retrieving file:', error);
    res.status(500).json({ error: 'Failed to retrieve requested file' });
  }
};

app.get('/api/books/file/:id', handleFileRetrieval);
app.get('/api/files/:id', handleFileRetrieval);


// API: Borrow a book
app.post('/api/books/:id/borrow', async (req, res) => {
  const { id } = req.params;
  try {
    if (isUsingMongoDB) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid book ID format' });
      }
      const book = await Book.findById(id);
      if (!book) {
        return res.status(404).json({ error: 'Book not found' });
      }
      if (!book.available) {
        return res.status(400).json({ error: 'This book is currently unavailable for borrowing' });
      }
      book.borrowedCount = (book.borrowedCount || 0) + 1;
      book.available = false;
      await book.save();
      return res.json({ message: 'Book borrowed successfully', book });
    } else {
      const books = await getBooksFromStorage();
      const bookIndex = books.findIndex(b => b._id === id || b.id === id);
      if (bookIndex === -1) {
        return res.status(404).json({ error: 'Book not found' });
      }
      const book = books[bookIndex];
      if (!book.available) {
        return res.status(400).json({ error: 'This book is currently unavailable for borrowing' });
      }
      book.borrowedCount = (book.borrowedCount || 0) + 1;
      book.available = false;
      books[bookIndex] = book;
      fs.writeFileSync(booksFilePath, JSON.stringify(books, null, 2), 'utf8');
      return res.json({ message: 'Book borrowed successfully', book });
    }
  } catch (error) {
    console.error('Borrow error:', error);
    res.status(500).json({ error: 'Failed to process borrow request' });
  }
});

// Alias for /api/borrow/:id
app.post('/api/borrow/:id', async (req, res) => {
  req.url = `/api/books/${req.params.id}/borrow`;
  app._router.handle(req, res);
});

// API: Return a borrowed book
app.post('/api/books/:id/return', async (req, res) => {
  const { id } = req.params;
  try {
    if (isUsingMongoDB) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid book ID format' });
      }
      const book = await Book.findById(id);
      if (!book) {
        return res.status(404).json({ error: 'Book not found' });
      }
      book.available = true;
      await book.save();
      return res.json({ message: 'Book returned successfully', book });
    } else {
      const books = await getBooksFromStorage();
      const bookIndex = books.findIndex(b => b._id === id || b.id === id);
      if (bookIndex === -1) {
        return res.status(404).json({ error: 'Book not found' });
      }
      const book = books[bookIndex];
      book.available = true;
      books[bookIndex] = book;
      fs.writeFileSync(booksFilePath, JSON.stringify(books, null, 2), 'utf8');
      return res.json({ message: 'Book returned successfully', book });
    }
  } catch (error) {
    console.error('Return error:', error);
    res.status(500).json({ error: 'Failed to process return request' });
  }
});

// Alias for /api/return/:id
app.post('/api/return/:id', async (req, res) => {
  req.url = `/api/books/${req.params.id}/return`;
  app._router.handle(req, res);
});

// API: Increment book read counter (Story 8: track popularity)
app.post('/api/books/:id/read', async (req, res) => {
  const { id } = req.params;
  try {
    if (isUsingMongoDB) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid book ID format' });
      }
      const book = await Book.findById(id);
      if (!book) {
        return res.status(404).json({ error: 'Book not found' });
      }
      book.readCount = (book.readCount || 0) + 1;
      await book.save();
      return res.json({ message: 'Read count updated successfully', book });
    } else {
      const books = await getBooksFromStorage();
      const bookIndex = books.findIndex(b => b._id === id || b.id === id);
      if (bookIndex === -1) {
        return res.status(404).json({ error: 'Book not found' });
      }
      const book = books[bookIndex];
      book.readCount = (book.readCount || 0) + 1;
      books[bookIndex] = book;
      fs.writeFileSync(booksFilePath, JSON.stringify(books, null, 2), 'utf8');
      return res.json({ message: 'Read count updated successfully', book });
    }
  } catch (error) {
    console.error('Read count error:', error);
    res.status(500).json({ error: 'Failed to update read count' });
  }
});

// Alias for /api/read/:id
app.post('/api/read/:id', async (req, res) => {
  req.url = `/api/books/${req.params.id}/read`;
  app._router.handle(req, res);
});

// API: AI explanation helper (NLP simulated service with translation)
// Supports both GET (for easy SW caching) and POST
app.all('/api/ai/clarify', (req, res) => {
  const word = req.method === 'GET' ? req.query.word : req.body.word;
  const contextText = req.method === 'GET' ? req.query.contextText : req.body.contextText;

  if (!word) {
    return res.status(400).json({ error: 'No word provided for clarification' });
  }

  const cleanWord = word.trim().toLowerCase();
  
  // 1. Direct dictionary match
  let result = nlpDictionary[cleanWord];

  // 2. Word-boundary / phrase match
  if (!result) {
    const keys = Object.keys(nlpDictionary);
    const matchedKey = keys.find(k => {
      const escapedK = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const escapedClean = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      
      const kRegex = new RegExp(`\\b${escapedK}\\b`, 'i');
      const cleanRegex = new RegExp(`\\b${escapedClean}\\b`, 'i');

      return kRegex.test(cleanWord) || cleanRegex.test(k);
    });

    if (matchedKey) {
      result = nlpDictionary[matchedKey];
    }
  }

  // 3. Fallback dynamic generator corresponding directly to the requested word/phrase
  if (!result) {
    const trimmedWord = word.trim();
    const capitalized = trimmedWord.charAt(0).toUpperCase() + trimmedWord.slice(1);
    
    result = {
      definition: `Explanation for "${capitalized}": In the context of this reading text, "${trimmedWord}" refers to a key term, concept, or element mentioned in the passage.`,
      context: contextText ? `Context: ${contextText.substring(0, 45)}` : 'Reading Vocabulary',
      translation: `"${capitalized}" - इस शब्द/वाक्यांश का अर्थ जानने के लिए पाठ्य संदर्भ देखें।`
    };
  }

  res.json({
    word: word.trim(),
    ...result,
    generatedAt: new Date().toISOString()
  });
});

// API: Analyze text and return difficult words (Story 7 backend NLP support)
app.post('/api/nlp/difficult-words', (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'No text provided for NLP difficulty analysis' });
  }
  
  const commonWords = new Set(['the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'is', 'are', 'was', 'were', 'been', 'has', 'had']);
  const knownDifficult = new Set(['photosynthesis', 'chlorophyll', 'satyagraha', 'ahimsa', 'democracy', 'equation', 'algebra', 'asteroid', 'oxygen', 'himalayas', 'glucose', 'evaporate', 'evaporation', 'condensation', 'precipitation', 'atmosphere', 'monasteries', 'pilgrimage', 'monals', 'leopards', 'orbit', 'dwarf', 'mercury', 'venus', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'advocated', 'organism', 'synthesize', 'pigment', 'carbon', 'dioxide', 'revolt', 'independence', 'mobilizing', 'perennial', 'calculating', 'ingredients', 'tributaries', 'glaciers', 'biodiversity', 'ecosystem', 'भासुरक', 'परछाईं', 'बुद्धि']);

  const words = text.split(/\s+/);
  const difficultMap = new Map();

  words.forEach(w => {
    const clean = w.trim().replace(/[.,/#!$%^&*;:{}=\-_`~()?"'।]/g, "");
    const lower = clean.toLowerCase();
    if (lower.length >= 4) {
      const isDifficult = knownDifficult.has(lower) || (!commonWords.has(lower) && lower.length >= 7);
      if (isDifficult && !difficultMap.has(lower)) {
        difficultMap.set(lower, { word: clean, lowerWord: lower });
      }
    }
  });

  res.json({
    totalDifficultWords: difficultMap.size,
    difficultWords: Array.from(difficultMap.values()).map(item => item.word)
  });
});

// Helper for filtering student progress records
function filterStudentProgressRecords(allRecords, filters = {}) {
  const { class: className, book, date, search } = filters;
  return allRecords.filter(record => {
    // Filter by class
    if (className && className !== 'All' && record.class !== className) {
      return false;
    }
    // Filter by book (matches bookId or bookTitle)
    if (book && book !== 'All') {
      const matchId = record.bookId === book;
      const matchTitle = record.bookTitle === book || record.bookTitle.toLowerCase().includes(book.toLowerCase());
      if (!matchId && !matchTitle) return false;
    }
    // Filter by date (YYYY-MM-DD prefix match)
    if (date && date !== 'All') {
      if (!record.lastReadDate || !record.lastReadDate.startsWith(date)) {
        return false;
      }
    }
    // Search query (student name, student ID, or book title)
    if (search && search.trim() !== '') {
      const query = search.trim().toLowerCase();
      const matchStudent = (record.studentName && record.studentName.toLowerCase().includes(query)) ||
                           (record.studentId && record.studentId.toLowerCase().includes(query));
      const matchBook = record.bookTitle && record.bookTitle.toLowerCase().includes(query);
      if (!matchStudent && !matchBook) return false;
    }
    return true;
  });
}

// API: Get student reading progress summaries with filtering
app.get('/api/dashboard/progress', async (req, res) => {
  try {
    const allRecords = await getStudentProgressFromStorage();
    const filteredRecords = filterStudentProgressRecords(allRecords, req.query);
    res.json(filteredRecords);
  } catch (error) {
    console.error('Error fetching dashboard progress:', error);
    res.status(500).json({ error: 'Failed to retrieve student reading progress' });
  }
});

// API: Get student reading progress for Story 6
app.get('/api/student/progress', async (req, res) => {
  try {
    const allRecords = await getStudentProgressFromStorage();
    const filteredRecords = filterStudentProgressRecords(allRecords, req.query);
    res.json(filteredRecords);
  } catch (error) {
    console.error('Error fetching student progress:', error);
    res.status(500).json({ error: 'Failed to retrieve student reading progress' });
  }
});

app.get('/api/progress', async (req, res) => {
  try {
    const allRecords = await getStudentProgressFromStorage();
    const filteredRecords = filterStudentProgressRecords(allRecords, req.query);
    res.json(filteredRecords);
  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({ error: 'Failed to retrieve student reading progress' });
  }
});


// API: Get summary statistics for teacher dashboard
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const allRecords = await getStudentProgressFromStorage();
    const filteredRecords = filterStudentProgressRecords(allRecords, req.query);

    const totalRecords = filteredRecords.length;
    const uniqueStudents = new Set(filteredRecords.map(r => r.studentId || r.studentName)).size;
    const totalPagesRead = filteredRecords.reduce((sum, r) => sum + (r.pagesRead || 0), 0);
    const avgPagesRead = totalRecords > 0 ? parseFloat((totalPagesRead / totalRecords).toFixed(1)) : 0;
    
    const totalCompletion = filteredRecords.reduce((sum, r) => {
      const pct = r.completionPercentage !== undefined ? r.completionPercentage : (r.totalPages ? Math.round((r.pagesRead / r.totalPages) * 100) : 0);
      return sum + pct;
    }, 0);
    const avgCompletionRate = totalRecords > 0 ? Math.round(totalCompletion / totalRecords) : 0;
    const totalTimeSpentMinutes = filteredRecords.reduce((sum, r) => sum + (r.minutesSpent || 0), 0);
    const completedCount = filteredRecords.filter(r => r.status === 'Completed').length;
    const inProgressCount = filteredRecords.filter(r => r.status === 'In Progress').length;

    res.json({
      totalStudents: uniqueStudents,
      totalRecords,
      totalPagesRead,
      avgPagesRead,
      avgCompletionRate,
      totalTimeSpentMinutes,
      completedCount,
      inProgressCount
    });
  } catch (error) {
    console.error('Error calculating dashboard stats:', error);
    res.status(500).json({ error: 'Failed to calculate summary statistics' });
  }
});

// API: Get filter metadata (classes, books, dates)
app.get('/api/dashboard/filters', async (req, res) => {
  try {
    const allRecords = await getStudentProgressFromStorage();
    const classes = ['All', ...new Set(allRecords.map(r => r.class).filter(Boolean))];
    
    const booksMap = {};
    allRecords.forEach(r => {
      if (r.bookTitle) {
        booksMap[r.bookId || r.bookTitle] = r.bookTitle;
      }
    });
    const books = Object.entries(booksMap).map(([id, title]) => ({ id, title }));

    const dates = ['All', ...new Set(allRecords.map(r => r.lastReadDate).filter(Boolean))].sort().reverse();

    res.json({ classes, books, dates });
  } catch (error) {
    console.error('Error fetching dashboard filters:', error);
    res.status(500).json({ error: 'Failed to retrieve filter options' });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;
