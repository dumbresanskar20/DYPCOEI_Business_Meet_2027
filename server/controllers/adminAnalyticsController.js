const Registration = require('../models/Registration');

function getIstDayBoundsUtc(referenceDate = new Date()) {
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(referenceDate.getTime() + istOffsetMs);
  const year = istNow.getUTCFullYear();
  const month = istNow.getUTCMonth();
  const day = istNow.getUTCDate();

  const startIstAsUtc = Date.UTC(year, month, day, 0, 0, 0, 0) - istOffsetMs;
  const endIstAsUtc = startIstAsUtc + 24 * 60 * 60 * 1000;

  return {
    start: new Date(startIstAsUtc),
    end: new Date(endIstAsUtc),
  };
}

async function getDashboardStats(_req, res, next) {
  try {
    const { start: todayStart, end: todayEnd } = getIstDayBoundsUtc();

    const [
      totalRegistrations,
      todaysRegistrations,
      confirmedRegistrations,
      cancelledRegistrations,
      attendedParticipants,
      optedInFutureCommunication,
      distinctCategories,
      distinctCities,
      distinctStates,
      recentRegistrations,
      topCategories,
      statusBreakdown,
    ] = await Promise.all([
      Registration.countDocuments(),
      Registration.countDocuments({ createdAt: { $gte: todayStart, $lt: todayEnd } }),
      Registration.countDocuments({ registrationStatus: 'Confirmed' }),
      Registration.countDocuments({ registrationStatus: 'Cancelled' }),
      Registration.countDocuments({ attendanceStatus: 'Attended' }),
      Registration.countDocuments({ futureCommunicationConsent: true }),
      Registration.distinct('businessCategory'),
      Registration.distinct('city'),
      Registration.distinct('state'),
      Registration.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select(
          'registrationId fullName businessName businessCategory city state registrationStatus attendanceStatus createdAt'
        )
        .lean(),
      Registration.aggregate([
        { $group: { _id: '$businessCategory', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 6 },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Registration.aggregate([
        { $group: { _id: '$registrationStatus', count: { $sum: 1 } } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalRegistrations,
        todaysRegistrations,
        confirmedRegistrations,
        cancelledRegistrations,
        totalBusinessCategories: distinctCategories.length,
        totalCities: distinctCities.length,
        totalStates: distinctStates.length,
        attendedParticipants,
        optedInFutureCommunication,
      },
      recentRegistrations,
      charts: {
        topCategories,
        statusBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getAnalytics(_req, res, next) {
  try {
    const [
      byCategory,
      byCity,
      byState,
      dailyTrends,
      byRegistrationStatus,
      byAttendanceStatus,
      optedInCount,
      notOptedInCount,
    ] = await Promise.all([
      Registration.aggregate([
        { $group: { _id: '$businessCategory', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Registration.aggregate([
        { $group: { _id: '$city', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 15 },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Registration.aggregate([
        { $group: { _id: '$state', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Registration.aggregate([
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt',
                timezone: '+05:30',
              },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, date: '$_id', count: 1 } },
      ]),
      Registration.aggregate([
        { $group: { _id: '$registrationStatus', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Registration.aggregate([
        { $group: { _id: '$attendanceStatus', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Registration.countDocuments({ futureCommunicationConsent: true }),
      Registration.countDocuments({ futureCommunicationConsent: false }),
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        byCategory,
        byCity,
        byState,
        dailyTrends,
        byRegistrationStatus,
        byAttendanceStatus,
        consentBreakdown: {
          optedIn: optedInCount,
          notOptedIn: notOptedInCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboardStats,
  getAnalytics,
};
