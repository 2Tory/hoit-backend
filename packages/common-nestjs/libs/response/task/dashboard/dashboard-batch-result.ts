export interface DashboardBatchResult {
  status: 'SUCCESS' | 'PARTIAL_FAILURE' | 'FAILED' | 'SKIPPED';
  date: string;
  totalProjects: number;
  successfulProjects: number;
  failedProjects: number;
  failedProjectUids: string[];
  unprocessedProjects?: number;
  batchError?:
    | 'LOCK_ACQUISITION'
    | 'PROJECT_LOOKUP'
    | 'PROJECT_TRANSACTION'
    | 'LOCK_RELEASE'
    | 'CONNECTION_RELEASE';
}
