import { BehaviorSubject, Observable, Subject } from 'rxjs';

export interface ChartItem {
  name: string;
  total: string;
  type?: string;
  workflow_name?: string;
  associate?: string;
}
export interface BucketWorkflow extends ChartItem {
  buckets: {
    '690+': string;
    660: string;
    630: string;
    600: string;
    570: string;
    540: string;
    510: string;
    480: string;
    450: string;
    420: string;
    390: string;
    360: string;
    330: string;
    300: string;
    270: string;
    240: string;
    210: string;
    180: string;
    150: string;
    120: string;
    90: string;
    60: string;
    30: string;
    current: string;
    type?: string;
  };
}
export interface MultiData {
  name: string;
  series: Array<{ name: string; value: number }>;
  workflow_name?: string;
  associate?: string;
  type?: string;
}
export interface StuffDashboard {
  owner_id: number;
  first_name: string;
  last_name: string;
  total: string;
  total_ontime: number;
  total_overdue: number;
  count: number;
  count_ontime: number;
  count_overdue: number;
}
export interface ArPayerDashboard {
  desc: string;
  total: string;
  totalSum: string;
  percent: number;
}
export interface ArTotalSum {
  total: string | number;
  completeWorkflows: string | number;
  incompleteOntimeWorkflows: string | number;
  incompleteOverdueWorkflows: string | number;
  balancesWithoutWorkflows: string | number;
}
export abstract class DashboardData {
  abstract onEmptyChart: Subject<boolean>;
  abstract arDueToIncompleteWorkflowsSum(facility_id?): Promise<Array<ChartItem>>;
  abstract facilities: BehaviorSubject<number[]>; // need to deprecate in case
  abstract arPerIncompleteTask(facility_id?): Promise<Array<ChartItem>>;
  abstract arPerIncompleteWorkflows(facility_id?): Promise<Array<ChartItem>>;
  abstract arPerIncompleteFacility(facility_id?): Promise<Array<ChartItem>>;
  abstract arBucketPerIncompleteWorkflow(facility_id?): Promise<Array<BucketWorkflow>>;
  abstract arPerIncompleteStaff(facility_id?): Promise<Array<StuffDashboard>>;
  abstract generateMultiArray(res: Array<BucketWorkflow>): MultiData[];
  abstract arPerFacility(facility_id?): Promise<Array<ChartItem>>;
  abstract arPerPayer(facility_id?): Promise<Array<ArPayerDashboard>>;
  abstract checkFacility(urlPath, facility_id?): string;
  abstract getArTotalSum(facility_id?): Promise<ArTotalSum>;
  abstract emailSubscription(status: number): Promise<any>;
  abstract formatCurrency(value: number): string;
  abstract clearCurrency(value: number): string;
  abstract getExternalReports(): Observable<any>;
  abstract getReportToken(groupId: string, reportId: string): Observable<any>;
  abstract getPowerbiPayerType(): Promise<any>;
  abstract arPerIncompleteCount(facility_id?): Promise<Array<StuffDashboard>>;
  abstract getReport(reportName: string): void;
  abstract getTaskCountByUsers(
    roles?: Array<string>,
    period?: 'week' | 'month',
    facilities?: number[],
    statuses?: Array<string>,
  ): Promise<any>;
  abstract createOrUpdateGlCodes(glCodes: string[]): Observable<any>;
}
