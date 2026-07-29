/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 2: BOOK ORGANIZATION API SERVICE
 * Real-time API Client & Mock Endpoint Service
 */

const STORY2_API_CONFIG = {
    baseUrl: 'https://api.ruralschool.lib/v1',
    simulatedLatencyMs: 300,
    onlineStatus: true
};

class BookOrganizationAPI {
    constructor() {
        this.storageKey = 'rural_lib_books';
        this.categoriesKey = 'rural_lib_categories';
        this.tagsKey = 'rural_lib_tags';
        this.initDefaultCategoriesAndTags();
    }

    // Initialize Default Categories and Tags if not present
    initDefaultCategoriesAndTags() {
        if (!localStorage.getItem(this.categoriesKey)) {
            const defaultCategories = [
                { id: 'cat-1', name: 'Science & Nature', icon: '🔬', color: '#0d9488', description: 'Experiments, EVS, Biology, Solar power & Physics' },
                { id: 'cat-2', name: 'Mathematics', icon: '📐', color: '#3b82f6', description: 'Vedic math, primary arithmetic, geometry & logic' },
                { id: 'cat-3', name: 'Folk Tales & Literature', icon: '📖', color: '#8b5cf6', description: 'Panchatantra, moral stories & Indian folklore' },
                { id: 'cat-4', name: 'Social Studies', icon: '🌏', color: '#f59e0b', description: 'History of India, Geography & Civics' },
                { id: 'cat-5', name: 'English Reader', icon: '🔤', color: '#ec4899', description: 'Grammar, phonics, storybooks & vocabulary' },
                { id: 'cat-6', name: 'Audiobooks & Media', icon: '🎧', color: '#10b981', description: 'Audio recordings, podcasts & listening modules' }
            ];
            localStorage.setItem(this.categoriesKey, JSON.stringify(defaultCategories));
        }

        if (!localStorage.getItem(this.tagsKey)) {
            const defaultTags = [
                { id: 'tag-1', name: 'STEM', color: '#0d9488' },
                { id: 'tag-2', name: 'Moral Stories', color: '#8b5cf6' },
                { id: 'tag-3', name: 'Primary', color: '#3b82f6' },
                { id: 'tag-4', name: 'Hands-on', color: '#f59e0b' },
                { id: 'tag-5', name: 'Puzzles', color: '#ec4899' },
                { id: 'tag-6', name: 'Audio', color: '#10b981' },
                { id: 'tag-7', name: 'Exam Prep', color: '#f43f5e' },
                { id: 'tag-8', name: 'Teacher Guide', color: '#64748b' }
            ];
            localStorage.setItem(this.tagsKey, JSON.stringify(defaultTags));
        }
    }

    // Helper: Simulate network delay
    async _delay() {
        return new Promise(resolve => setTimeout(resolve, STORY2_API_CONFIG.simulatedLatencyMs));
    }

    // GET /api/v1/books (Fetch all books with organization metadata)
    async fetchBooks() {
        await this._delay();
        const data = localStorage.getItem(this.storageKey);
        if (!data) return [];
        return JSON.parse(data);
    }

    // PATCH /api/v1/books/:id/category (Update single book's category)
    async updateBookCategory(bookId, newCategory) {
        await this._delay();
        const books = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
        const index = books.findIndex(b => b.id === bookId);
        if (index === -1) {
            throw new Error(`Book with ID ${bookId} not found in library database.`);
        }
        books[index].category = newCategory;
        books[index].lastUpdated = new Date().toISOString();
        localStorage.setItem(this.storageKey, JSON.stringify(books));
        return books[index];
    }

    // PATCH /api/v1/books/:id/tags (Update single book's tags array)
    async updateBookTags(bookId, newTags) {
        await this._delay();
        const books = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
        const index = books.findIndex(b => b.id === bookId);
        if (index === -1) {
            throw new Error(`Book with ID ${bookId} not found.`);
        }
        books[index].tags = newTags;
        books[index].lastUpdated = new Date().toISOString();
        localStorage.setItem(this.storageKey, JSON.stringify(books));
        return books[index];
    }

    // POST /api/v1/books/batch-category (Batch assign category to multiple books)
    async batchUpdateCategory(bookIds, newCategory) {
        await this._delay();
        const books = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
        let updatedCount = 0;

        books.forEach(b => {
            if (bookIds.includes(b.id)) {
                b.category = newCategory;
                b.lastUpdated = new Date().toISOString();
                updatedCount++;
            }
        });

        localStorage.setItem(this.storageKey, JSON.stringify(books));
        return { updatedCount, category: newCategory };
    }

    // POST /api/v1/books/batch-tags (Batch assign tag to multiple books)
    async batchAddTag(bookIds, tagToAdd) {
        await this._delay();
        const books = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
        let updatedCount = 0;

        books.forEach(b => {
            if (bookIds.includes(b.id)) {
                if (!b.tags) b.tags = [];
                if (!b.tags.includes(tagToAdd)) {
                    b.tags.push(tagToAdd);
                    b.lastUpdated = new Date().toISOString();
                    updatedCount++;
                }
            }
        });

        localStorage.setItem(this.storageKey, JSON.stringify(books));
        return { updatedCount, tag: tagToAdd };
    }

    // GET /api/v1/categories
    async fetchCategories() {
        await this._delay();
        return JSON.parse(localStorage.getItem(this.categoriesKey) || '[]');
    }

    // POST /api/v1/categories (Add new category)
    async createCategory(categoryData) {
        await this._delay();
        const categories = JSON.parse(localStorage.getItem(this.categoriesKey) || '[]');
        if (categories.some(c => c.name.toLowerCase() === categoryData.name.toLowerCase())) {
            throw new Error(`Category "${categoryData.name}" already exists!`);
        }
        const newCat = {
            id: `cat-${Date.now().toString().slice(-4)}`,
            name: categoryData.name,
            icon: categoryData.icon || '📚',
            color: categoryData.color || '#3b82f6',
            description: categoryData.description || ''
        };
        categories.push(newCat);
        localStorage.setItem(this.categoriesKey, JSON.stringify(categories));
        return newCat;
    }

    // DELETE /api/v1/categories/:id
    async deleteCategory(catId) {
        await this._delay();
        let categories = JSON.parse(localStorage.getItem(this.categoriesKey) || '[]');
        const cat = categories.find(c => c.id === catId);
        if (!cat) throw new Error('Category not found.');

        categories = categories.filter(c => c.id !== catId);
        localStorage.setItem(this.categoriesKey, JSON.stringify(categories));
        return cat;
    }

    // GET /api/v1/tags
    async fetchTags() {
        await this._delay();
        return JSON.parse(localStorage.getItem(this.tagsKey) || '[]');
    }

    // POST /api/v1/tags (Add new custom tag)
    async createTag(tagData) {
        await this._delay();
        const tags = JSON.parse(localStorage.getItem(this.tagsKey) || '[]');
        if (tags.some(t => t.name.toLowerCase() === tagData.name.toLowerCase())) {
            throw new Error(`Tag "${tagData.name}" already exists!`);
        }
        const newTag = {
            id: `tag-${Date.now().toString().slice(-4)}`,
            name: tagData.name,
            color: tagData.color || '#0d9488'
        };
        tags.push(newTag);
        localStorage.setItem(this.tagsKey, JSON.stringify(tags));
        return newTag;
    }
}

// Export global instance
window.bookOrgAPI = new BookOrganizationAPI();
