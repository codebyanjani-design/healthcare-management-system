const express = require('express');
const { getClinicOverview } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');
const hipaaAuditLogger = require('../middleware/hipaaLogger');

const router = express.Router();

// Only admin can access analytics
router.use(protect);
router.use(authorize('admin'));

router.get('/overview', hipaaAuditLogger('READ', 'Analytics'), getClinicOverview);

module.exports = router;
