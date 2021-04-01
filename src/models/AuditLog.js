const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  userRole: String,
  action: {
    type: String,
    enum: ['CREATE', 'READ', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'EXPORT'],
    required: true
  },
  resourceType: {
    type: String,
    required: true
  },
  resourceId: String,
  ipAddress: String,
  endpoint: String,
  method: String,
  status: Number,
  details: String,
  timestamp: {
    type: Date,
    default: Date.now,
    expires: 31536000 // Automatically delete logs after 1 year (HIPAA retention depends on specific state/fed laws, typically 6+ years but 1 year used for mock)
  }
});

// Indexing for faster log queries
auditLogSchema.index({ userId: 1, action: 1, timestamp: -1 });
auditLogSchema.index({ resourceType: 1, resourceId: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
