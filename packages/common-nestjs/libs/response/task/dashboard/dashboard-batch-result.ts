export const dashboardBatchErrorCodes = [
  'LOCK_ACQUISITION',
  'PROJECT_LOOKUP',
  'PROJECT_TRANSACTION',
  'PROJECT_COMMIT_UNKNOWN',
  'LOCK_RELEASE',
  'CONNECTION_RELEASE',
] as const;

export interface DashboardBatchResult {
  status: 'SUCCESS' | 'PARTIAL_FAILURE' | 'FAILED' | 'SKIPPED';
  date: string;
  totalProjects: number;
  successfulProjects: number;
  failedProjects: number;
  failedProjectUids: string[];
  commitUnknownProjectUids?: string[];
  commitUnknownCount?: number;
  unprocessedProjects?: number;
  batchError?: (typeof dashboardBatchErrorCodes)[number];
}
