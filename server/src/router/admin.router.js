const express = require('express');
const router = express.Router();

const { getAllUsers } = require('../controllers/user.controller');
const { protect, adminOnly } = require('../middlewares/auth.middleware');

router.get('/users', protect, adminOnly, getAllUsers);

module.exports = router;
