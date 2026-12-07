const Activity = require('../models/activity.model');

const getActivities = async (req, res) => {
    try {
        const activities = await Activity.find({ 
            user: req.user.id }
        ).populate('user', 'name')
        .populate('task', 'title status')
        .sort({ createdAt: -1 });

        res.status(200).json(activities);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching activities' });
    }
}

module.exports = {
    getActivities
};