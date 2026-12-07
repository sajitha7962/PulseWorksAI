const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: true
    },
    path: {
        type: String,
        required: true
    },
    publicId: {
        type: String,
        required: true
    },
    mimeType: {
        type: String,
        enum: ['image/png', 'image/jpeg'],
        required: true
    },
    size: {
        type: Number,
        max: 5 * 1024 * 1024,
        required: true
    }
});

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        minlength: 3,
        maxlength: 120
    },
    description: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['To do', 'Doing', 'Done'],
        default: 'To do'
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Urgent'],
        default: 'Medium'
    },
    dueDate: {
        type: Date
    },
    attachments: [attachmentSchema],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;