const express = require('express');
const router = express.Router();

const { getTasks, createTask, getTaskById, updateTask, deleteTask, addAttachment, deleteAttachment } = require('../controllers/task.controller');
const { summarizeTask, askTask } = require('../controllers/ai.controller');
const { protect, adminOnly } = require('../middlewares/auth.middleware');
const { uploadAttachment } = require('../middlewares/upload.middleware');


router.get('/', protect, getTasks);
router.post('/', protect, createTask);
router.get('/:id', protect, getTaskById);
router.patch('/:id', protect, updateTask);
router.delete('/:id', protect, deleteTask);
router.post('/:id/attachments', protect, uploadAttachment, addAttachment);
router.delete('/:id/attachments/:attachmentId', protect, deleteAttachment);
router.post('/:id/summarize', protect, summarizeTask);
router.post('/:id/ask', protect, askTask);
module.exports = router;