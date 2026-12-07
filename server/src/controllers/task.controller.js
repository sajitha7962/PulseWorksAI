const Task = require('../models/task.model');
const Activity = require('../models/activity.model');
const mongoose = require('mongoose');
const cloudinary = require('../config/cloudinary');

const uploadToCloudinary = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: 'pulseworks_attachments', resource_type: 'image' },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );
        stream.end(fileBuffer);
    });
};

const getTasks = async (req, res) => {
    try {
        const { status, priority, search } = req.query;

        const filter = { createdBy: req.user.id };

        if (status && status !== 'All') {
            filter.status = status;
        }

        if (priority && priority !== 'All') {
            filter.priority = priority;
        }

        if (search && search.trim()) {
            filter.$or = [
                { title: { $regex: search.trim(), $options: 'i' } },
                { description: { $regex: search.trim(), $options: 'i' } }
            ];
        }

        const tasks = await Task.find(filter)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });
        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tasks' });
    }

}

const createTask = async (req, res) => {
    try {
        const { title, description, status, priority, dueDate } = req.body;

        const trimmedTitle = typeof title === 'string' ? title.trim() : '';

        if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
            return res.status(400).json({ message: 'Title must be 3-120 characters' });
        }


        const taskData = {
            title: trimmedTitle,
            description: description || '',
            createdBy: req.user.id
        }

        if (status) taskData.status = status;
        if (priority) taskData.priority = priority;
        if (dueDate) {
            const parsedDate = new Date(dueDate);
            if (isNaN(parsedDate.getTime())) {
                return res.status(400).json({ message: 'Invalid due date' });
            }
            taskData.dueDate = parsedDate;
        }

        const task = await Task.create(taskData);

        await Activity.create({
            task: task._id,
            user: req.user.id,
            action: 'created',
            message: `Created task "${task.title}"`
        });

        await task.populate('createdBy', 'name email');

        res.status(201).json(task);
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Error creating task' });
    }
}

const getTaskById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const task = await Task.findById(id).populate('createdBy', 'name email');

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.createdBy._id.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }
        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching task' });
    }
}

const updateTask = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const { title, description, status, priority, dueDate } = req.body;

        const previousState = task.status;

        if (title !== undefined) {
            const trimedTitle = typeof title === 'string' ? title.trim() : '';

            if (trimedTitle.length < 3 || trimedTitle.length > 120) {
                return res.status(400).json({ message: 'Title must be 3-120 characters' });
            }

            task.title = trimedTitle;
        }

        if (description !== undefined) task.description = description;
        if (status !== undefined) task.status = status;
        if (priority !== undefined) task.priority = priority;
        if (dueDate !== undefined) {
            if (dueDate === null || dueDate === '') {
                task.dueDate = undefined;
            } else {
                const parsedDate = new Date(dueDate);
                if (isNaN(parsedDate.getTime())) {
                    return res.status(400).json({ message: 'Invalid due date' });
                }
                task.dueDate = parsedDate;
            }
        }
        await task.save();

        const statusChanged = status !== undefined && task.status !== previousState;

        await Activity.create({
            task: task._id,
            user: req.user.id,
            action: statusChanged ? 'status_changed' : 'updated',
            message: statusChanged ? `Changed status from "${previousState}" to "${task.status}"` : `Updated task "${task.title}"`
        });

        await task.populate('createdBy', 'name email');

        res.status(200).json(task);
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Error updating task' });
    }
}

const deleteTask = async (req, res) => {

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }

        for (const attachment of task.attachments) {
            if (attachment.publicId) {
                await cloudinary.uploader.destroy(attachment.publicId);
            }
        }

        await task.deleteOne();

        await Activity.create({
            task: task._id,
            user: req.user.id,
            action: 'deleted',
            message: `Deleted task "${task.title}"`
        });

        res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting task' });
    }
}





const addAttachment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Please attach a PNG or JPG image' });
        }

        const result = await uploadToCloudinary(req.file.buffer);

        task.attachments.push({
            filename: req.file.originalname,
            path: result.secure_url,
            publicId: result.public_id,
            mimeType: req.file.mimetype,
            size: req.file.size
        });

        await task.save();

        await Activity.create({
            task: task._id,
            user: req.user.id,
            action: 'attachment_added',
            message: `Added attachment "${req.file.originalname}" to "${task.title}"`
        });

        await task.populate('createdBy', 'name email');

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: 'Error uploading attachment' });
    }
};

const deleteAttachment = async (req, res) => {
    try {
        const { id, attachmentId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(attachmentId)) {
            return res.status(400).json({ message: 'Invalid task or attachment ID' });
        }

        const task = await Task.findById(id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const attachment = task.attachments.id(attachmentId);

        if (!attachment) {
            return res.status(404).json({ message: 'Attachment not found' });
        }

        if (attachment.publicId) {
            await cloudinary.uploader.destroy(attachment.publicId);
        }

        const removedName = attachment.filename;
        attachment.deleteOne();
        await task.save();

        await Activity.create({
            task: task._id,
            user: req.user.id,
            action: 'attachment_removed',
            message: `Removed attachment "${removedName}" from "${task.title}"`
        });

        await task.populate('createdBy', 'name email');

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({ message: 'Error removing attachment' });
    }
};





module.exports = {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    getTaskById,
    addAttachment,
    deleteAttachment
};