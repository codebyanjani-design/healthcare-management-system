const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');

// @desc    Get clinic revenue and appointment stats
// @route   GET /api/v1/analytics/overview
// @access  Private (Admin)
exports.getClinicOverview = async (req, res, next) => {
  try {
    // Complex Aggregation Pipeline
    const overviewStats = await Appointment.aggregate([
      {
        $match: {
          status: { $in: ['Completed', 'No-Show', 'Scheduled'] }
        }
      },
      {
        $facet: {
          "revenueStats": [
            { $match: { status: 'Completed' } },
            {
              $group: {
                _id: { 
                  month: { $month: "$appointmentDate" },
                  year: { $year: "$appointmentDate" }
                },
                totalRevenue: { $sum: "$cost" },
                averageVisitCost: { $avg: "$cost" },
                completedVisits: { $sum: 1 }
              }
            },
            { $sort: { "_id.year": -1, "_id.month": -1 } }
          ],
          "appointmentStatusStats": [
            {
              $group: {
                _id: "$status",
                count: { $sum: 1 }
              }
            }
          ],
          "doctorPerformance": [
            { $match: { status: 'Completed' } },
            {
              $group: {
                _id: "$doctor",
                patientsSeen: { $sum: 1 },
                revenueGenerated: { $sum: "$cost" }
              }
            },
            {
              $lookup: {
                from: "users",
                localField: "_id",
                foreignField: "_id",
                as: "doctorInfo"
              }
            },
            {
              $project: {
                _id: 1,
                patientsSeen: 1,
                revenueGenerated: 1,
                doctorName: { $arrayElemAt: ["$doctorInfo.name", 0] }
              }
            },
            { $sort: { revenueGenerated: -1 } }
          ]
        }
      }
    ]);

    // Patient Demographics Pipeline
    const patientDemographics = await Patient.aggregate([
      {
        $group: {
          _id: {
            ageGroup: {
              $switch: {
                branches: [
                  { case: { $lte: [ { $subtract: [ new Date(), "$dateOfBirth" ] }, 18 * 365 * 24 * 60 * 60 * 1000 ] }, then: "0-18" },
                  { case: { $lte: [ { $subtract: [ new Date(), "$dateOfBirth" ] }, 35 * 365 * 24 * 60 * 60 * 1000 ] }, then: "19-35" },
                  { case: { $lte: [ { $subtract: [ new Date(), "$dateOfBirth" ] }, 60 * 365 * 24 * 60 * 60 * 1000 ] }, then: "36-60" }
                ],
                default: "60+"
              }
            },
            gender: "$gender"
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.ageGroup": 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        appointmentAndRevenue: overviewStats[0],
        demographics: patientDemographics
      }
    });
  } catch (error) {
    next(error);
  }
};
