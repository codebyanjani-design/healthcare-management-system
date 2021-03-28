const AuditLog = require('../models/AuditLog');

const hipaaAuditLogger = (action, resourceType) => {
  return async (req, res, next) => {
    const originalSend = res.send;
    
    res.send = function (body) {
      res.send = originalSend;
      
      // We only want to log successful accesses or meaningful attempts
      // In a real system, you might log failures too.
      
      const logEntry = new AuditLog({
        userId: req.user ? req.user._id : null,
        userRole: req.user ? req.user.role : 'anonymous',
        action: action,
        resourceType: resourceType,
        resourceId: req.params.id || req.body.id || null,
        ipAddress: req.ip,
        endpoint: req.originalUrl,
        method: req.method,
        status: res.statusCode,
        timestamp: new Date(),
        // Mock payload masking for HIPAA compliance
        details: 'Data accessed or modified according to action type'
      });

      // Fire and forget logging
      logEntry.save().catch(err => console.error('Failed to write audit log', err));
      
      return res.send(body);
    };

    next();
  };
};

module.exports = hipaaAuditLogger;
