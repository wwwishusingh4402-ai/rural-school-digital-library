/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 8: MONGOOSE DATA MODEL
 * Student Reading Progress Schema
 */

const mongoose = require('mongoose');

const BookmarkSchema = new mongoose.Schema({
    pageNumber: {
        type: Number,
        required: true,
        min: 1
    },
    note: {
        type: String,
        default: 'Bookmark saved'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const ReadingHistorySchema = new mongoose.Schema({
    timestamp: {
        type: Date,
        default: Date.now
    },
    pageReached: {
        type: Number,
        required: true
    },
    sessionDurationMinutes: {
        type: Number,
        default: 5
    }
});

const StudentProgressSchema = new mongoose.Schema({
    studentId: {
        type: String,
        required: true,
        index: true,
        trim: true
    },
    studentName: {
        type: String,
        required: true,
        default: 'Student'
    },
    class: {
        type: String,
        default: 'Class 6'
    },
    bookId: {
        type: String,
        required: true,
        index: true,
        trim: true
    },
    bookTitle: {
        type: String,
        required: true,
        trim: true
    },
    currentPage: {
        type: Number,
        required: true,
        default: 1,
        min: 1
    },
    pagesRead: {
        type: Number,
        default: 0
    },
    totalPages: {
        type: Number,
        required: true,
        default: 1,
        min: 1
    },
    readingPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    completionPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    minutesSpent: {
        type: Number,
        default: 0
    },
    lastReadDate: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        default: 'In Progress'
    },
    completed: {
        type: Boolean,
        default: false
    },
    bookmarks: [BookmarkSchema],
    readingHistory: [ReadingHistorySchema],
    lastActivityTimestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Compound Index to quickly lookup progress per student per book
StudentProgressSchema.index({ studentId: 1, bookId: 1 }, { unique: true });

// Pre-save Middleware: Auto-calculate reading percentage and completion status
StudentProgressSchema.pre('save', function (next) {
    if (this.totalPages > 0) {
        this.readingPercentage = Math.min(100, Math.round((this.currentPage / this.totalPages) * 100));
    }
    if (this.readingPercentage >= 100) {
        this.completed = true;
    }
    this.lastActivityTimestamp = new Date();
    next();
});

module.exports = mongoose.model('StudentProgress', StudentProgressSchema);
