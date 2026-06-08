import { ColumnsItem } from '../column-settings/column-settings.component';
export interface FilterObject {
  id: number;
  uuid: string;
  title: string;
  data: any;
  sortOrders?: Array<string>;
  customFilter?: CustomFilterObject[];
  type: string;
  availability: string;
  created_at: string;
  created_by: {
    id: number;
    email: string;
    name: string;
  };
  columnSetting?: ColumnsItem[];
  customInboxFilter?: any;
}

export interface CustomFilterObject {
  id: string | number; // uuid
  type: 'group' | 'filter';
  column?: string;
  value?: string | string[] | number[] | any;
  condition: 'and' | 'or' | 'in' | 'contains' | 'between';
  items?: CustomFilterObject[];
  errors?: Array<any>;
  mapping?: string;
  csv?: string;
  table?: string;
  rule_code?: number;
}

export interface WorkflowItem {
  id: number;
  name: string;
  attached_to: string;
}
export interface FilterMetaObject {
  id: number;
  title: string;
}
