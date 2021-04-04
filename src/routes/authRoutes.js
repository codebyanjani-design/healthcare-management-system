const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const hipaaAuditLogger = require('../middleware/hipaaLogger');

const router = express.Router();

// Using authLimiter for login
router.post('/register', register);
router.post('/login', authLimiter, hipaaAuditLogger('LOGIN', 'User'), login);
router.get('/me', protect, getMe);

module.exports = router;
