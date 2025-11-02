/**
 * Centralized Mock Data Service
 *
 * This service provides consistent mock data with properly calculated statistics.
 * When replaced with real API calls, the calculation logic remains the same.
 */

// Base configuration for mock data generation
const BASE_CONFIG = {
  totalConsents: 15247,
  activeConsentsPercentage: 0.977, // 97.7% active rate
  revocationRatePercentage: 0.023, // 2.3% revocation rate
  pendingAnchorsPercentage: 0.0058, // 0.58% pending (89/15247)
  monthlyGrowthRate: 0.138, // 13.8% growth rate this month
};

// Historical data (last 6 months for trends)
const generateHistoricalData = (totalConsents: number, growthRate: number) => {
  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  const data = [];

  let current = totalConsents;
  for (let i = months.length - 1; i >= 0; i--) {
    data.unshift({
      month: months[i],
      value: Math.round(current),
    });
    current = current / (1 + growthRate); // Work backwards
  }

  return data;
};

// Calculate statistics from base values
const calculateStats = () => {
  const {
    totalConsents,
    activeConsentsPercentage,
    revocationRatePercentage,
    pendingAnchorsPercentage,
    monthlyGrowthRate
  } = BASE_CONFIG;

  // Calculate derived values
  const activeConsents = Math.round(totalConsents * activeConsentsPercentage);
  const revokedConsents = totalConsents - activeConsents;
  const pendingAnchors = Math.round(totalConsents * pendingAnchorsPercentage);
  const anchoredConsents = totalConsents - pendingAnchors;

  // Calculate monthly growth
  const lastMonthTotal = Math.round(totalConsents / (1 + monthlyGrowthRate));
  const thisMonthNew = totalConsents - lastMonthTotal;
  const growthPercentage = monthlyGrowthRate * 100;

  // Calculate weekly growth
  const weeklyGrowthRate = monthlyGrowthRate / 4;
  const lastWeekTotal = Math.round(totalConsents / (1 + weeklyGrowthRate));
  const thisWeekNew = totalConsents - lastWeekTotal;

  return {
    // Primary metrics
    totalConsents,
    activeConsents,
    revokedConsents,
    revocationRate: revocationRatePercentage * 100,

    // Anchoring metrics
    pendingAnchors,
    anchoredConsents,
    anchoringSuccessRate: (anchoredConsents / totalConsents) * 100,

    // Growth metrics
    thisMonthNew,
    growthPercentage,
    lastMonthTotal,
    thisWeekNew,
    weeklyGrowthRate: weeklyGrowthRate * 100,

    // Historical trends
    historicalData: generateHistoricalData(totalConsents, monthlyGrowthRate / 6), // Monthly avg
  };
};

// Purpose breakdown (must add up to totalConsents)
const generatePurposeBreakdown = (totalConsents: number) => {
  // Calculate first 4 normally, set last to remainder to ensure exact sum
  const countMl = Math.round(totalConsents * 0.42);
  const countAnalytics = Math.round(totalConsents * 0.28);
  const countProduct = Math.round(totalConsents * 0.18);
  const countMarketing = Math.round(totalConsents * 0.08);
  const countSharing = totalConsents - (countMl + countAnalytics + countProduct + countMarketing);
  
  return [
    { purpose: 'ML Training', count: countMl, percentage: 42 },
    { purpose: 'Analytics', count: countAnalytics, percentage: 28 },
    { purpose: 'Product Improvement', count: countProduct, percentage: 18 },
    { purpose: 'Marketing', count: countMarketing, percentage: 8 },
    { purpose: 'Data Sharing', count: countSharing, percentage: 4 },
  ];
};

// Data type breakdown (must add up to totalConsents)
const generateDataTypeBreakdown = (totalConsents: number) => {
  // Calculate first 4 normally, set last to remainder to ensure exact sum
  const countChat = Math.round(totalConsents * 0.38);
  const countProfile = Math.round(totalConsents * 0.25);
  const countUsage = Math.round(totalConsents * 0.20);
  const countVoice = Math.round(totalConsents * 0.12);
  const countLocation = totalConsents - (countChat + countProfile + countUsage + countVoice);
  
  return [
    { type: 'Chat Messages', count: countChat, percentage: 38 },
    { type: 'User Profile', count: countProfile, percentage: 25 },
    { type: 'Usage Data', count: countUsage, percentage: 20 },
    { type: 'Voice Recordings', count: countVoice, percentage: 12 },
    { type: 'Location Data', count: countLocation, percentage: 5 },
  ];
};

// Time-series data for charts
const generateTimeSeriesData = (totalConsents: number, months: number = 6) => {
  const monthLabels = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  const data = [];

  let current = totalConsents;
  const avgGrowthRate = BASE_CONFIG.monthlyGrowthRate;

  for (let i = months - 1; i >= 0; i--) {
    const active = Math.round(current * BASE_CONFIG.activeConsentsPercentage);
    const revoked = current - active;

    data.unshift({
      month: monthLabels[i],
      total: Math.round(current),
      active,
      revoked,
      pending: Math.round(current * BASE_CONFIG.pendingAnchorsPercentage),
    });

    current = current / (1 + avgGrowthRate);
  }

  return data;
};

// Recent activity (generated from stats)
const generateRecentActivity = (stats: any) => {
  const activities = [
    {
      id: 1,
      type: 'consent_created',
      user: 'user_7a9c2f1d',
      action: 'New consent recorded',
      details: 'ML Training, Chat Messages',
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 mins ago
      status: 'success',
    },
    {
      id: 2,
      type: 'consent_anchored',
      user: 'system',
      action: 'Batch anchored to blockchain',
      details: `${Math.round(stats.pendingAnchors / 10)} consents anchored`,
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
      status: 'success',
    },
    {
      id: 3,
      type: 'consent_revoked',
      user: 'user_3e8f9b2a',
      action: 'Consent revoked',
      details: 'User deletion request',
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 mins ago
      status: 'warning',
    },
    {
      id: 4,
      type: 'policy_created',
      user: 'admin',
      action: 'New policy created',
      details: 'Data Collection Policy v2.1',
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2 hours ago
      status: 'info',
    },
    {
      id: 5,
      type: 'consent_created',
      user: 'user_1f4e8c5b',
      action: 'New consent recorded',
      details: 'Analytics, Usage Data',
      timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), // 3 hours ago
      status: 'success',
    },
  ];

  return activities;
};

// User engagement segments (calculated from totalConsents)
const generateUserSegments = (totalConsents: number) => {
  return [
    {
      segment: 'Highly Engaged',
      consents: Math.round(totalConsents * 0.35),
      avgPerUser: 4.2,
      revocationRate: 0.8,
    },
    {
      segment: 'Moderate Users',
      consents: Math.round(totalConsents * 0.42),
      avgPerUser: 2.1,
      revocationRate: 1.9,
    },
    {
      segment: 'Low Activity',
      consents: Math.round(totalConsents * 0.18),
      avgPerUser: 1.2,
      revocationRate: 4.5,
    },
    {
      segment: 'One-time Users',
      consents: Math.round(totalConsents * 0.05),
      avgPerUser: 1.0,
      revocationRate: 8.2,
    },
  ];
};

// Main mock data service
export const mockDataService = {
  getStats: () => calculateStats(),

  getPurposeBreakdown: () => {
    const stats = calculateStats();
    return generatePurposeBreakdown(stats.totalConsents);
  },

  getDataTypeBreakdown: () => {
    const stats = calculateStats();
    return generateDataTypeBreakdown(stats.totalConsents);
  },

  getTimeSeriesData: () => {
    const stats = calculateStats();
    return generateTimeSeriesData(stats.totalConsents);
  },

  getRecentActivity: () => {
    const stats = calculateStats();
    return generateRecentActivity(stats);
  },

  getUserSegments: () => {
    const stats = calculateStats();
    return generateUserSegments(stats.totalConsents);
  },

  // Complete analytics data (for Analytics page)
  getAnalyticsData: () => {
    const stats = calculateStats();
    return {
      overview: {
        totalConsents: stats.totalConsents,
        activeConsents: stats.activeConsents,
        revocationRate: stats.revocationRate,
        anchoringSuccess: stats.anchoringSuccessRate,
      },
      trends: {
        thisMonth: stats.thisMonthNew,
        growthRate: stats.growthPercentage,
        thisWeek: stats.thisWeekNew,
        weeklyGrowthRate: stats.weeklyGrowthRate,
      },
      timeSeries: generateTimeSeriesData(stats.totalConsents),
      purposeBreakdown: generatePurposeBreakdown(stats.totalConsents),
      dataTypeBreakdown: generateDataTypeBreakdown(stats.totalConsents),
      userSegments: generateUserSegments(stats.totalConsents),
      recentActivity: generateRecentActivity(stats),
    };
  },
};

export default mockDataService;
