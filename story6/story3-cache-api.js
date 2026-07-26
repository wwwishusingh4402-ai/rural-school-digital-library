/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 3: OFFLINE READING & CACHE API
 * Real-time Offline Cache, Content Loader & Cloud Sync Engine
 */

class OfflineCacheEngine {
    constructor() {
        this.cacheKey = 'rural_lib_offline_books';
        this.progressKey = 'rural_lib_reading_progress';
        this.syncQueueKey = 'rural_lib_sync_queue';
        this.simulatedNetworkState = true; // true = online, false = offline

        this.initDefaultBookContents();
        this.setupNetworkListeners();
    }

    // Network Status Checker
    isOnline() {
        // Returns simulated status if toggled manually, or browser status
        return this.simulatedNetworkState && navigator.onLine;
    }

    setSimulatedNetwork(isOnline) {
        this.simulatedNetworkState = isOnline;
        const event = new CustomEvent('networkstatechange', { detail: { isOnline: this.isOnline() } });
        window.dispatchEvent(event);
        if (this.isOnline()) {
            this.syncReadingProgressToCloud();
        }
    }

    setupNetworkListeners() {
        window.addEventListener('online', () => {
            const event = new CustomEvent('networkstatechange', { detail: { isOnline: this.isOnline() } });
            window.dispatchEvent(event);
            this.syncReadingProgressToCloud();
        });

        window.addEventListener('offline', () => {
            const event = new CustomEvent('networkstatechange', { detail: { isOnline: false } });
            window.dispatchEvent(event);
        });
    }

    // Default Rich Book Chapters for Rural School Reader
    initDefaultBookContents() {
        if (!localStorage.getItem(this.cacheKey)) {
            const sampleContents = {
                "book-101": {
                    id: "book-101",
                    title: "Panchatantra Stories & Animal Fables",
                    author: "Vishnu Sharma",
                    isCached: true,
                    cachedAt: new Date().toISOString(),
                    sizeKb: 1450,
                    chapters: [
                        {
                            id: "ch-1",
                            title: "Chapter 1: The Monkey and the Crocodile (बंदर और मगरमच्छ)",
                            pages: [
                                {
                                    pageNumber: 1,
                                    text: `<h3>The Monkey and the Crocodile</h3><p>Once upon a time, in a dense forest along the banks of the sacred Ganges river, lived a clever monkey named Ranga. Ranga lived on a grand Jamun (Java plum) tree that produced sweet, juicy berries all year round.</p><p>Every day, Ranga would eat the delicious fruits and enjoy the cool river breeze. One day, a friendly crocodile named Makara swam to the riverbank under the Jamun tree, looking for rest after a long swim.</p><div class="reader-illustration">🐒 🌳 🐊</div><blockquote class="moral-quote">"True friendship is built on trust and kindness, not deception."</blockquote>`
                                },
                                {
                                    pageNumber: 2,
                                    text: `<h3>The Sweet Plums</h3><p>Ranga saw the tired crocodile and called out kindly, "Welcome, friend! You look exhausted. Please accept these fresh Jamun fruits from my tree."</p><p>Ranga plucked the sweetest berries and threw them down to Makara. Makara ate them greedily and thanked the generous monkey. From that day on, the crocodile visited the tree every afternoon, and the two became close friends.</p><p>Makara would share stories of the underwater world, and Ranga would share berries and news of the forest.</p>`
                                },
                                {
                                    pageNumber: 3,
                                    text: `<h3>The Test of Loyalty</h3><p>One evening, Makara took some berries home to his wife. His wife loved the sweet fruit but grew envious. She thought, "If the monkey eats such sweet fruits every day, his heart must be the sweetest thing in the world!"</p><p>She demanded that Makara bring her the monkey's heart. Makara was heartbroken and refused at first, but his wife feigned illness, claiming only a monkey's heart could cure her.</p><p>With a heavy spirit, Makara swam back to the Jamun tree to invite Ranga to his house across the river for dinner...</p>`
                                }
                            ]
                        },
                        {
                            id: "ch-2",
                            title: "Chapter 2: The Lion and the Clever Rabbit (शेर और चतुर खरगोश)",
                            pages: [
                                {
                                    pageNumber: 4,
                                    text: `<h3>The Tyrant Lion</h3><p>In a lush mountain valley lived a fierce lion named Bhasuraka. He slaughtered forest animals recklessly, far beyond what he needed for food.</p><p>Terrified for their survival, the animals held a council and approached the lion with a proposal: "O King of the Jungle, if you stop indiscriminate hunting, we will send one animal to your den every day as your meal."</p><div class="reader-illustration">🦁 🐰 🕳️</div>`
                                },
                                {
                                    pageNumber: 5,
                                    text: `<h3>The Smart Rabbit's Plan</h3><p>One day, it was the turn of a tiny, wise rabbit named Damanaka. On his way to the lion's den, Damanaka walked very slowly, plotting a clever scheme to free the jungle forever.</p><p>When he finally arrived late, Bhasuraka roared in fury. Damanaka bowed humbly and said, "My Lord, six rabbits were sent for your meal, but another giant lion stopped us on the way and claimed to be the true king of this forest!"</p><blockquote class="moral-quote">"Intelligence is far superior to mere brute strength."</blockquote>`
                                }
                            ]
                        }
                    ]
                },
                "book-102": {
                    id: "book-102",
                    title: "Rural Science & Hands-On Nature Experiments",
                    author: "Dr. A.P.J. Abdul Kalam Science Forum",
                    isCached: true,
                    cachedAt: new Date().toISOString(),
                    sizeKb: 2100,
                    chapters: [
                        {
                            id: "ch-1",
                            title: "Experiment 1: Solar Water Purifier for Villages",
                            pages: [
                                {
                                    pageNumber: 1,
                                    text: `<h3>Solar Distillation & Water Purification</h3><p>Clean drinking water is vital for every rural home. In this experiment, we build a simple solar water purifier using a plastic bowl, a glass cup, and clear plastic wrap.</p><p><strong>Materials Needed:</strong> Large plastic bowl, small drinking cup, muddy water, plastic wrap, a small stone, and sunlight.</p><div class="reader-illustration">☀️ 🥣 💧</div>`
                                },
                                {
                                    pageNumber: 2,
                                    text: `<h3>How Solar Distillation Works</h3><p>1. Pour 2 inches of muddy water into the outer bowl.<br>2. Place the clean, empty glass cup right in the center.<br>3. Cover the bowl tightly with plastic wrap.<br>4. Place a small stone in the center of the plastic wrap directly above the glass cup.<br>5. Place the setup in bright sunlight for 3 hours.</p><p>Sunlight evaporates the pure water, leaving mud behind. Condensation forms under the plastic, drops slide toward the stone weight, and pure drinking water drips into the clean cup!</p>`
                                }
                            ]
                        }
                    ]
                }
            };
            localStorage.setItem(this.cacheKey, JSON.stringify(sampleContents));
        }
    }

    // Get List of Cached Books
    getCachedBooks() {
        const cache = JSON.parse(localStorage.getItem(this.cacheKey) || '{}');
        return Object.values(cache);
    }

    // Cache a New Book for Offline Use
    async downloadBookForOffline(book) {
        // Simulate downloading book content assets
        await new Promise(res => setTimeout(res, 600));

        const cache = JSON.parse(localStorage.getItem(this.cacheKey) || '{}');
        cache[book.id] = {
            id: book.id,
            title: book.title,
            author: book.author,
            isCached: true,
            cachedAt: new Date().toISOString(),
            sizeKb: Math.floor(Math.random() * 1000) + 1200,
            chapters: [
                {
                    id: "ch-1",
                    title: `Chapter 1: Introduction to ${book.title}`,
                    pages: [
                        {
                            pageNumber: 1,
                            text: `<h3>${book.title}</h3><p>Author: ${book.author}</p><p>This learning resource has been cached for offline reading in rural school classrooms. All chapters and diagrams are available locally without an internet connection.</p><div class="reader-illustration">📚 📖 💡</div>`
                        },
                        {
                            pageNumber: 2,
                            text: `<h3>Key Learning Outcomes</h3><p>1. Master foundational concepts in ${book.category}.<br>2. Practice exercises designed for ${book.grade}.<br>3. Develop critical thinking and self-paced study skills.</p>`
                        }
                    ]
                }
            ]
        };

        localStorage.setItem(this.cacheKey, JSON.stringify(cache));
        return cache[book.id];
    }

    // Remove Book Cache
    removeBookCache(bookId) {
        const cache = JSON.parse(localStorage.getItem(this.cacheKey) || '{}');
        if (cache[bookId]) {
            delete cache[bookId];
            localStorage.setItem(this.cacheKey, JSON.stringify(cache));
        }
    }

    // Get Book Content for Offline Reader (Handles Missing / Corrupted Files)
    getBookContent(bookId) {
        const cache = JSON.parse(localStorage.getItem(this.cacheKey) || '{}');
        const bookData = cache[bookId];

        if (!bookData) {
            // Check if user is offline trying to read uncached file
            if (!this.isOnline()) {
                throw new Error("OFFLINE_MISSING_FILE: This book has not been downloaded for offline reading yet. Please connect to the internet to download it.");
            } else {
                throw new Error("NOT_CACHED: Book contents are being fetched live from cloud...");
            }
        }

        if (!bookData.chapters || bookData.chapters.length === 0) {
            throw new Error("CORRUPTED_FILE: Book file appears corrupted or empty. Please re-download the resource.");
        }

        return bookData;
    }

    // Save Reading Progress Offline
    saveReadingProgress(bookId, pageNumber, totalPages, chapterTitle = '') {
        const progressData = JSON.parse(localStorage.getItem(this.progressKey) || '{}');
        const percentage = Math.round((pageNumber / totalPages) * 100);

        const progressEntry = {
            bookId,
            pageNumber,
            totalPages,
            percentage,
            chapterTitle,
            lastReadTimestamp: new Date().toISOString(),
            syncedToCloud: this.isOnline()
        };

        progressData[bookId] = progressEntry;
        localStorage.setItem(this.progressKey, JSON.stringify(progressData));

        if (!this.isOnline()) {
            // Queue for cloud sync when connection returns
            const queue = JSON.parse(localStorage.getItem(this.syncQueueKey) || '[]');
            queue.push(progressEntry);
            localStorage.setItem(this.syncQueueKey, JSON.stringify(queue));
        }

        return progressEntry;
    }

    // Get Reading Progress for a Book
    getReadingProgress(bookId) {
        const progressData = JSON.parse(localStorage.getItem(this.progressKey) || '{}');
        return progressData[bookId] || { pageNumber: 1, percentage: 0 };
    }

    // Synchronize Reading Progress when Internet Restored
    async syncReadingProgressToCloud() {
        const queue = JSON.parse(localStorage.getItem(this.syncQueueKey) || '[]');
        if (queue.length === 0) return 0;

        // Simulate network API request to sync progress to cloud server
        await new Promise(res => setTimeout(res, 400));
        const syncedCount = queue.length;

        // Mark entries as synced
        const progressData = JSON.parse(localStorage.getItem(this.progressKey) || '{}');
        queue.forEach(item => {
            if (progressData[item.bookId]) {
                progressData[item.bookId].syncedToCloud = true;
            }
        });

        localStorage.setItem(this.progressKey, JSON.stringify(progressData));
        localStorage.setItem(this.syncQueueKey, JSON.stringify([])); // Clear sync queue

        const event = new CustomEvent('readingsynced', { detail: { syncedCount } });
        window.dispatchEvent(event);

        return syncedCount;
    }

    // Calculate Total Cache Size Used
    getTotalCacheSizeMb() {
        const cache = this.getCachedBooks();
        const totalKb = cache.reduce((acc, b) => acc + (b.sizeKb || 1200), 0);
        return (totalKb / 1024).toFixed(1);
    }
}

// Global Cache Engine Instance
window.offlineCacheEngine = new OfflineCacheEngine();
