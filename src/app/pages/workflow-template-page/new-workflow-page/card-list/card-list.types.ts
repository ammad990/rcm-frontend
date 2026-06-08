export interface CardOption {
  id?: number;
  title: string;
  description: string;
  slug: SlugOptionCard;
  icon: string;
  children?: CardOption[];
}
export interface WorkflowOptions {
  attached_to: string | null;
  workflow_type: string | null;
  trigger_type: string | null;
  report_type: string | null;
  report_name: string | null;
  report_code: string | null;
  report_id: number | null;
  bucket: string | null;
  settings: string | null;
}
export type SlugOptionCard =
  | 'resident'
  | 'balance'
  | 'bucket'
  | 'facility'
  | 'company'
  | 'employee'
  | 'PayerType'
  | 'automatic-trigger'
  | 'scheduled-trigger'
  | 'activity-emr-software'
  | 'second-fase-empty'
  | 'activity-ar-proactive'
  | 'manual-trigger'
  | 'payer';
