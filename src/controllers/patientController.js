const Patient = require('../models/Patient');

// @desc    Get all patients (with pagination and basic filtering)
// @route   GET /api/v1/patients
// @access  Private (Admin, Doctor, Nurse, Receptionist)
exports.getPatients = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    
    let query = {};
    if (search) {
      query = { $text: { $search: search } };
    }

    const patients = await Patient.find(query)
      .populate('assignedDoctor', 'name email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Patient.countDocuments(query);

    res.status(200).json({
      success: true,
      data: patients,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single patient
// @route   GET /api/v1/patients/:id
// @access  Private (Admin, Doctor, Nurse, Receptionist)
exports.getPatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('assignedDoctor', 'name email');
      
    if (!patient) {
      res.status(404);
      return next(new Error('Patient not found'));
    }
    
    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new patient
// @route   POST /api/v1/patients
// @access  Private (Admin, Receptionist)
exports.createPatient = async (req, res, next) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json({
      success: true,
      data: patient
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient
// @route   PUT /api/v1/patients/:id
// @access  Private (Admin, Doctor, Receptionist)
exports.updatePatient = async (req, res, next) => {
  try {
    let patient = await Patient.findById(req.params.id);
    
    if (!patient) {
      res.status(404);
      return next(new Error('Patient not found'));
    }
    
    // Check permissions
    if (req.user.role === 'doctor' && patient.assignedDoctor.toString() !== req.user.id) {
      res.status(403);
      return next(new Error('Not authorized to update this patient'));
    }

    patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    next(error);
  }
};
