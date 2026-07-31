/**
 * RURAL SCHOOL DIGITAL LIBRARY - MONGOOSE DATA MODEL
 * User Authentication & RBAC Schema (Student & Teacher Roles)
 */

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },
    passwordHash: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['student', 'teacher', 'admin'],
        required: true,
        default: 'student',
        index: true
    },
    schoolName: {
        type: String,
        default: 'Government Rural Secondary School, Bihar'
    },
    gradeLevel: {
        type: String,
        default: 'Class 8-A'
    },
    avatarUrl: {
        type: String,
        default: 'assets/images/user-avatar.jpg'
    },
    lastLogin: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', UserSchema);
