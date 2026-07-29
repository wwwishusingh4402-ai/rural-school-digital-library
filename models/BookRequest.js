/**
 * RURAL SCHOOL DIGITAL LIBRARY - MONGOOSE DATA MODEL
 * Student Book Request Schema (Story 24)
 */

const mongoose = require('mongoose');

const BookRequestSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    author: {
        type: String,
        default: 'Unknown'
    },
    category: {
        type: String,
        default: 'General'
    },
    requestedBy: {
        type: String,
        required: true
    },
    studentGrade: {
        type: String,
        default: 'Class 6-8'
    },
    reason: {
        type: String,
        default: ''
    },
    upvotes: {
        type: Number,
        default: 1
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Procuring', 'Available'],
        default: 'Pending'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('BookRequest', BookRequestSchema);
