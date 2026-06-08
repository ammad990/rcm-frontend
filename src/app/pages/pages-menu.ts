import { NbMenuItem } from '@nebular/theme';
import { StorageService } from '../@core/utils/storage.service';
import { LINKS } from './page-links';
export const currentUser = JSON.parse(StorageService.getItem('ARP-user'));
export const MENU_ITEMS: NbMenuItem[] = [
  {
    title: 'Dashboard',
    link: LINKS.DASHBOARD,
    home: true,
  },
  {
    title: 'AR Aging',
    link: LINKS.AR_AGING,
  },
  {
    title: 'Task Inbox',
    link: LINKS.INBOX,
  },
  {
    title: 'Workflows',
    icon: 'chevron-down',
    link: LINKS.WORKFLOWS,
    children: [
      {
        title: 'Workflow Templates',
        link: LINKS.WORKFLOW_TEMPLATES,
        pathMatch: 'prefix',
      },
    ],
  },
  {
    title: 'Patients',
    link: LINKS.RESIDENTS,
  },
  {
    title: 'Reports',
    icon: 'chevron-down',
    link: LINKS.REPORTS,
    children: [
      {
        title: 'Uploads',
        link: LINKS.UPLOADS,
      },
    ],
  },
  {
    title: 'Users',
    icon: 'chevron-down',
    link: LINKS.USERS,
    children: [
      {
        title: 'Settings',
        link: LINKS.SETTINGS,
      },
    ],
  },
];
