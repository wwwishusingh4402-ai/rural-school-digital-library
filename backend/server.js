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

// Path to mock books file
const booksFilePath = path.join(__dirname, 'data', 'books.json');

// Connect to MongoDB if MONGO_URI is present, otherwise fallback to mock JSON
let isUsingMongoDB = false;
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/rural_library';

mongoose.connect(mongoURI)
  .then(() => {
    console.log('Successfully connected to MongoDB.');
    isUsingMongoDB = true;
  })
  .catch((err) => {
    console.warn('MongoDB connection failed. Falling back to local JSON database.', err.message);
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
  available: { type: Boolean, default: true }
}, { timestamps: true });

const Book = mongoose.model('Book', bookSchema);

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

// Helper to save book (to DB or File)
async function saveBookToStorage(bookData) {
  if (isUsingMongoDB) {
    const newBook = new Book(bookData);
    return await newBook.save();
  } else {
    const books = await getBooksFromStorage();
    const newBook = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...bookData,
      borrowedCount: 0,
      available: true
    };
    books.push(newBook);
    fs.writeFileSync(booksFilePath, JSON.stringify(books, null, 2), 'utf8');
    return newBook;
  }
}

// NLP dictionary for offline-capable explanations
const nlpDictionary = {
  // English words
  'solar system': {
    definition: 'The collection of eight planets and their moons in orbit round the sun, together with smaller bodies in the form of asteroids, meteoroids, and comets.',
    context: 'Astronomy',
    translation: 'सौर मंडल (Saur Mandal) - सूर्य और उसके चारों ओर घूमने वाले ग्रहों का समूह।'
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

// API: Get books
app.get('/api/books', async (req, res) => {
  try {
    const books = await getBooksFromStorage();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve books' });
  }
});

// API: Add a new book (Teacher / Librarian collection management)
app.post('/api/books', async (req, res) => {
  const { title, author, category, description, language, coverImage, content } = req.body;
  if (!title || !author || !category || !description || !language || !content) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const newBook = await saveBookToStorage({
      title, author, category, description, language, coverImage, content
    });
    res.status(201).json(newBook);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save book' });
  }
});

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

// API: AI explanation helper (NLP simulated service with translation)
// Supports both GET (for easy SW caching) and POST
app.all('/api/ai/clarify', (req, res) => {
  const word = req.method === 'GET' ? req.query.word : req.body.word;
  const contextText = req.method === 'GET' ? req.query.contextText : req.body.contextText;

  if (!word) {
    return res.status(400).json({ error: 'No word provided for clarification' });
  }

  const cleanWord = word.trim().toLowerCase();
  
  // Look up in our rich local dictionary
  let result = nlpDictionary[cleanWord];

  // If not found, do some fuzzy match/prefix search
  if (!result) {
    const keys = Object.keys(nlpDictionary);
    const matchedKey = keys.find(k => cleanWord.includes(k) || k.includes(cleanWord));
    if (matchedKey) {
      result = nlpDictionary[matchedKey];
    }
  }

  // Fallback dynamic generator using heuristic NLP rules (e.g. suffixes, context clues)
  if (!result) {
    result = {
      definition: `A terms representing "${word}". Context clues indicate it relates to the subject matter of the text.`,
      context: contextText ? `Context: ${contextText.substring(0, 50)}...` : 'General Reading',
      translation: `कृपया इस शब्द "${word}" के अनुवाद के लिए पुस्तकालय सहायक या शब्दकोश से संपर्क करें।`
    };
  }

  res.json({
    word,
    ...result,
    generatedAt: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
