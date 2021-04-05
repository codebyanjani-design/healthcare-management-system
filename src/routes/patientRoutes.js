const express = require('express');
const { 
  getPatients, 
  getPatient, 
  createPatient, 
  updatePatient 
} = require('../controllers/patientController');

const { protect, authorize } = require('../middleware/authMiddleware');
const hipaaAuditLogger = require('../middleware/hipaaLogger');

const router = express.Router();

// All routes are protected
router.use(protect);

router
  .route('/')
  .get(authorize('admin', 'doctor', 'nurse', 'receptionist'), hipaaAuditLogger('READ', 'Patient'), getPatients)
  .post(authorize('admin', 'receptionist'), hipaaAuditLogger('CREATE', 'Patient'), createPatient);

router
  .route('/:id')
  .get(authorize('admin', 'doctor', 'nurse', 'receptionist'), hipaaAuditLogger('READ', 'Patient'), getPatient)
  .put(authorize('admin', 'doctor', 'receptionist'), hipaaAuditLogger('UPDATE', 'Patient'), updatePatient);

module.exports = router;
