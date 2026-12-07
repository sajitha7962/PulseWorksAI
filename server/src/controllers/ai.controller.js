const mongoose = require('mongoose');
const { GoogleGenAI, createPartFromBase64 } = require('@google/genai');
const Task = require('../models/task.model');

const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const getAuthorizedTask = async (taskId, userId, res) => {
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
        res.status(400).json({ message: 'Invalid task ID' });
        return null;
    }

    const task = await Task.findById(taskId);
    if (!task) {
        res.status(404).json({ message: 'Task not found' });
        return null;
    }

    if (task.createdBy.toString() !== userId) {
        res.status(403).json({ message: 'Access denied' });
        return null;
    }

    return task;
};

const getGenAIClient = (res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
        res.status(503).json({ message: 'GEMINI_API_KEY is not configured in .env' });
        return null;
    }
    return new GoogleGenAI({ apiKey });
};

const buildTaskContext = async (task, instructionPrompt) => {
    const attachmentNames = task.attachments.map((att) => att.filename);
    const taskContextText = [
        `Task Title: ${task.title}`,
        `Status: ${task.status}`,
        `Priority: ${task.priority}`,
        `Due Date: ${task.dueDate ? task.dueDate.toISOString().split('T')[0] : 'None'}`,
        `Description: ${task.description || 'No description provided.'}`,
        `Attached Files: ${attachmentNames.length ? attachmentNames.join(', ') : 'None'}`,
        '',
        instructionPrompt
    ].join('\n');

    const parts = [taskContextText];
    const usedSources = [];

    for (const attachment of task.attachments) {
        if (!attachment.path) continue;
        try {
            const response = await fetch(attachment.path);
            if (!response.ok) continue;
            const arrayBuffer = await response.arrayBuffer();
            const base64Data = Buffer.from(arrayBuffer).toString('base64');
            parts.push(createPartFromBase64(base64Data, attachment.mimeType));
            usedSources.push(attachment.filename);
        } catch (err) {
            console.error(`Failed to load attachment ${attachment.filename}:`, err.message);
        }
    }

    return { parts, sources: usedSources };
};

// POST /api/v1/tasks/:id/summarize
const summarizeTask = async (req, res) => {
    try {
        const task = await getAuthorizedTask(req.params.id, req.user.id, res);
        if (!task) return;

        const ai = getGenAIClient(res);
        if (!ai) return;

        const prompt =
            'Provide a concise, actionable summary of this task based on its title, description, metadata, and any attached images.';
        const { parts, sources } = await buildTaskContext(task, prompt);

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: parts
        });

        res.status(200).json({
            summary: response.text,
            sources
        });
    } catch (error) {
        console.error('AI summarize error:', error);
        res.status(500).json({ message: 'Failed to generate AI summary' });
    }
};

// POST /api/v1/tasks/:id/ask
const askTask = async (req, res) => {
    try {
        const { question } = req.body;
        const trimmedQuestion = typeof question === 'string' ? question.trim() : '';

        if (!trimmedQuestion) {
            return res.status(400).json({ message: 'Question is required' });
        }

        const task = await getAuthorizedTask(req.params.id, req.user.id, res);
        if (!task) return;

        const ai = getGenAIClient(res);
        if (!ai) return;

        const prompt = [
            'Answer the user question strictly using the task details and attached images above.',
            'If the answer is not present in the task or attachments, say so clearly.',
            `Question: ${trimmedQuestion}`
        ].join('\n');

        const { parts, sources } = await buildTaskContext(task, prompt);

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: parts
        });

        res.status(200).json({
            answer: response.text,
            sources
        });
    } catch (error) {
        console.error('AI ask error:', error);
        res.status(500).json({ message: 'Failed to answer question' });
    }
};

module.exports = {
    summarizeTask,
    askTask
};
