/**
 * RURAL SCHOOL DIGITAL LIBRARY - MONGOOSE DATA MODEL
 * Book Catalog Schema for all 28 Stories & Resources
 */

const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
    id: {
        type: String,
        required: false,
        index: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    author: {
        type: String,
        required: true,
        trim: true
    },
    isbn: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        required: true,
        index: true
    },
    language: {
        type: String,
        required: true,
        index: true
    },
    pageCount: {
        type: Number,
        default: 100
    },
    pubYear: {
        type: Number,
        default: 2021
    },
    popularity: {
        type: Number,
        default: 4.5
    },
    level: {
        type: String,
        default: 'Class 1-10'
    },
    coverImage: {
        type: String,
        default: ''
    },
    coverUrl: {
        type: String,
        default: ''
    },
    shortDesc: {
        type: String,
        default: ''
    },
    description: {
        type: String,
        default: ''
    },
    content: {
        type: String,
        default: ''
    },
    borrowedCount: {
        type: Number,
        default: 0
    },
    readCount: {
        type: Number,
        default: 0
    },
    available: {
        type: Boolean,
        default: true
    },
    fileId: {
        type: String,
        default: ''
    },
    fileName: {
        type: String,
        default: ''
    },
    fileType: {
        type: String,
        default: ''
    },
    fileSize: {
        type: Number,
        default: 0
    },
    fileUrl: {
        type: String,
        default: ''
    },
    allowedGrades: {
        type: [String],
        default: ['All']
    },
    allowedGroups: {
        type: [String],
        default: ['All']
    },
    totalCopies: {
        type: Number,
        default: 5
    },
    availableCopies: {
        type: Number,
        default: 5
    },
    grade: {
        type: String,
        default: 'Primary (Class 1-5)'
    },
    format: {
        type: String,
        default: 'Physical Book'
    },
    status: {
        type: String,
        default: 'Available'
    },
    tags: {
        type: [String],
        default: []
    },
    lastUpdated: {
        type: String,
        default: ''
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Book', BookSchema);
