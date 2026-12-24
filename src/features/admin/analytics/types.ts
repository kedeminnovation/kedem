export type VisitorAnalyticsSummary = {
  totalVisits: number;
  uniqueIpCount: number;
  visitsThisMonth: number;
};

export type VisitorMonthCount = {
  month: string;
  visits: number;
};

export type VisitorIpSummary = {
  ipAddress: string;
  totalVisits: number;
  lastSeenAt: string;
  months: VisitorMonthCount[];
};

export type VisitorAnalyticsReport = VisitorAnalyticsSummary & {
  visitors: VisitorIpSummary[];
};
