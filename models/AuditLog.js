/**
 * RURAL SCHOOL DIGITAL LIBRARY - MONGOOSE DATA MODEL
 * Catalog Action Audit Log Schema (Story 25)
 */

const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    userRole: {
        type: String,
        required: true
    },
    action: {
        type: String,
        required: true
    },
    bookTitle: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);
