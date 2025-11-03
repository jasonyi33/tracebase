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

  // Treat growthRate as 6-month cumulative, calculate compound monthly rate
  const monthlyRate = Math.pow(1 + growthRate, 1 / 6) - 1;

  let current = totalConsents;
  for (let i = months.length - 1; i >= 0; i--) {
    data.unshift({
      month: months[i],
      value: Math.round(current),
    });
    current = current / (1 + monthlyRate); // Work backwards with compound monthly rate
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
    historicalData: generateHistoricalData(totalConsents, monthlyGrowthRate),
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

  // Treat monthlyGrowthRate as 6-month cumulative, calculate compound monthly rate
  const avgGrowthRate = Math.pow(1 + BASE_CONFIG.monthlyGrowthRate, 1 / months) - 1;

  let current = totalConsents;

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

// Generate consents by day with dynamic dates (relative to today)
const generateConsentsByDay = (days: number) => {
  return Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - i));
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // Generate realistic data with variation
    const baseConsents = 2000 + Math.floor(Math.random() * 1200);
    const baseRevocations = 38 + Math.floor(Math.random() * 20);
    const growth = parseFloat(((baseConsents / 2500) * 6).toFixed(1));
    
    return {
      date: dateStr,
      consents: baseConsents,
      revocations: baseRevocations,
      growth
    };
  });
};

// Calculate revocation trend from consents data
const generateRevocationTrend = (consentsByDay: Array<{ date: string; consents: number; revocations: number }>) => {
  return consentsByDay.map(day => ({
    date: day.date,
    revocationRate: parseFloat(((day.revocations / day.consents) * 100).toFixed(2)),
    revocations: day.revocations
  }));
};

// Purpose × Data Type cross-analysis
const generateCrossAnalysisData = () => {
  return [
    { purpose: 'ML Training', userProfiles: 2850, behavioral: 1920, usage: 1180, preferences: 320, location: 180 },
    { purpose: 'Product Improvement', userProfiles: 1420, behavioral: 1140, usage: 820, preferences: 280, location: 160 },
    { purpose: 'Analytics', userProfiles: 680, behavioral: 840, usage: 920, preferences: 180, location: 60 },
    { purpose: 'Marketing', userProfiles: 240, behavioral: 220, usage: 140, preferences: 680, location: 200 },
    { purpose: 'Research', userProfiles: 50, behavioral: 60, usage: 60, preferences: 390, location: 257 },
  ];
};

// Consent retention analysis
const generateRetentionData = () => {
  return [
    { timeframe: '<24h', count: 45 },
    { timeframe: '1-7 days', count: 72 },
    { timeframe: '1-4 weeks', count: 89 },
    { timeframe: '1-3 months', count: 48 },
    { timeframe: '3+ months', count: 13 },
  ];
};

// CCPA opt-out tracking
const generateCcpaData = () => {
  return [
    { month: 'Oct', rate: 1.25 },
    { month: 'Nov', rate: 1.32 },
    { month: 'Dec', rate: 1.30 },
    { month: 'Jan', rate: 1.32 },
  ];
};

// Policy version distribution
const generatePolicyVersions = () => {
  return [
    { version: 'v3.2 (Current)', consents: 12480, percentage: 81.9 },
    { version: 'v3.1', consents: 2120, percentage: 13.9 },
    { version: 'v3.0', consents: 520, percentage: 3.4 },
    { version: 'v2.x (Legacy)', consents: 127, percentage: 0.8 },
  ];
};

// Data deletion metrics
const generateDeletionMetrics = () => {
  return {
    totalRequests: 284,
    completed: 276,
    pending: 8,
    avgTime: '4.2 hours',
    slaCompliance: 97.2,
    byType: [
      { type: 'Full Account Deletion', count: 142, avgTime: '5.1 hours' },
      { type: 'Partial Data Deletion', count: 98, avgTime: '3.2 hours' },
      { type: 'Consent Revocation', count: 44, avgTime: '2.8 hours' },
    ]
  };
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

  // New dynamic data methods for Analytics page
  getConsentsByDay: (days: number) => generateConsentsByDay(days),
  
  getRevocationTrend: (consentsByDay: Array<{ date: string; consents: number; revocations: number }>) => 
    generateRevocationTrend(consentsByDay),
  
  getCrossAnalysisData: () => generateCrossAnalysisData(),
  
  getRetentionData: () => generateRetentionData(),
  
  getCcpaData: () => generateCcpaData(),
  
  getPolicyVersions: () => generatePolicyVersions(),
  
  getDeletionMetrics: () => generateDeletionMetrics(),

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
