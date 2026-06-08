import { CardOption } from './card-list.types';

export const CARD_OPTIONS: CardOption[] = [
  {
    title: 'Patient',
    description: 'Start a workflow whose Tasks are related to patients.',
    icon: '/assets/images/workflow-types/resident.png',
    slug: 'resident',
  },
  {
    title: 'Balance',
    description: 'Start a workflow whose Tasks are related to balances.',
    icon: '/assets/images/workflow-types/balance.png',
    slug: 'balance',
  },
  {
    title: 'Bucket',
    description:
      'Start a workflow whose Tasks are related to buckets (for example the current, 30, 60 or 90 day buckets).',
    icon: '/assets/images/workflow-types/bucket.png',
    slug: 'bucket',
  },
  {
    title: 'Facility',
    description: 'Start a workflow whose Tasks are related to facilities.',
    icon: '/assets/images/workflow-types/facility.png',
    slug: 'facility',
  },
  {
    title: 'Company',
    description: 'Start a workflow whose Tasks are related to the whole Company.',
    icon: '/assets/images/workflow-types/company.png',
    slug: 'company',
  },
  {
    title: 'Employee',
    description: 'Start a workflow whose Tasks are related to  employee members.',
    icon: '/assets/images/workflow-types/staff.png',
    slug: 'employee',
  },
  {
    title: 'Payer Type',
    description: 'Start a workflow whose Tasks are related to Payer Types.',
    icon: '/assets/images/workflow-types/payer-type.png',
    slug: 'PayerType',
  },
  {
    title: 'Payer',
    description: 'Start a workflow whose Tasks are related to Payers.',
    icon: '/assets/images/workflow-types/payer.png',
    slug: 'payer',
  },
];

export const CARD_WORKFLOWS_OPTIONS: CardOption[] = [
  {
    title: 'Automatic trigger',
    description: 'Trigger the Workflow automatically.',
    icon: '/assets/images/workflow-types/automatic-trigger.png',
    slug: 'automatic-trigger',
    children: [
      {
        title: 'Activity in your EMR software',
        description: 'Trigger based on values in a report file we pull from your EMR (or other software).',
        icon: '/assets/images/workflow-types/activity-emr-software.png',
        slug: 'activity-emr-software',
      },
      {
        title: 'Activity in AR Proactive',
        description: 'Trigger based on values in our database.',
        icon: '/assets/images/workflow-types/activity-ar-proactive.png',
        slug: 'activity-ar-proactive',
      },
    ],
  },
  {
    title: 'Scheduled trigger',
    description: 'Set up a recurring trigger that repeats at specific date and time.',
    icon: '/assets/images/workflow-types/scheduled-trigger.png',
    slug: 'scheduled-trigger',
  },
  {
    title: 'Manual trigger',
    description: 'Trigger the Workflow manually.',
    icon: '/assets/images/workflow-types/manual-trigger.png',
    slug: 'manual-trigger',
  },
];
export const WORKFLOW_ATTACHED = [
  'resident',
  'balance',
  'bucket',
  'facility',
  'company',
  'employee',
  'payer',
  'PayerType',
];
export const WORKFLOW_TYPE = ['automatic-trigger', 'scheduled-trigger', 'manual-trigger'];
export const TRIGGER_TYPE = ['activity-emr-software', 'activity-ar-proactive'];
export const REPORT_TYPE = {
  PCC: 'PointClickCare.com',
  CR: 'CentralReach.com',
  CC: 'Clinicient.com',
  DKS: 'Klein Software',
  HP: 'Healthpac (HP)',
  HCS: 'Optimal Therapy (HCS)',
};
