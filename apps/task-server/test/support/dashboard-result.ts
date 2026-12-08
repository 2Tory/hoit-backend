// Test-only contract. Legacy handlers can still return void and compile.
export interface DashboardBatchResult {
  status: 'SUCCESS' | 'PARTIAL_FAILURE' | 'FAILED' | 'SKIPPED';
  date: string;
  totalProjects: number;
  successfulProjects: number;
  failedProjects: number;
  failedProjectUids: string[];
}
