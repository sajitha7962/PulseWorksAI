const express = require('express');
const router = express.Router();

const { getActivities } = require('../controllers/activity.controller');
const { protect } = require('../middlewares/auth.middleware');



router.get('/', protect, getActivities);

module.exports = router;