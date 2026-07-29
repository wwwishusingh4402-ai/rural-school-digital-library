/**
 * RURAL SCHOOL DIGITAL LIBRARY - MONGOOSE DATA MODEL
 * AI Explanation Feedback Schema (Story 28)
 */

const mongoose = require('mongoose');

const ExplanationFeedbackSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    explanationId: {
        type: String,
        required: true
    },
    rating: {
        type: String,
        enum: ['helpful', 'not_helpful'],
        required: true
    },
    comment: {
        type: String,
        default: ''
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ExplanationFeedback', ExplanationFeedbackSchema);
