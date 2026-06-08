import { BehaviorSubject, Subject } from 'rxjs';
import { Pagination } from './inbox';

export interface Name {
  first_name: string;
  last_name: string;
}
export interface BalanceItem {
  id: number;
  total: string;
  payer: {
    id: number;
    desc: string;
    type_id: string;
    type: string;
  };
}
export interface BalanceBucketItem extends BalanceItem {
  buckets: BucketItem[];
}
export interface BucketItem {
  desc: string;
  name: string;
  total: number;
}
export interface FacilityItem {
  id: number;
  name: string;
  code: string;
}
export interface PayerItem {
  id: number;
  desc: string;
}
export interface PayerTypeItem {
  id: string;
  name: string;
}
export interface ResidentItem extends Name {
  id: number;
  resident_id: string | number;
  facility_id: number;
  facility_name: string;
  facility_code: number;
  balances: Array<BalanceItem>;
}
export interface SaveResident {
  id?: number;
  resident_id: string | number;
  facility_id: number;
  first_name: string;
  last_name: string;
  middle_name: string;
  birth_date: string;
}
export interface ResidentInfo {
  summary: string;
  creator_id: number;
  editor_id: number;
  created_at: string;
  updated_at: string;
}
export interface SingleResident extends Name {
  id: number;
  resident_id: string | number;
  birth_date: string;
  discharged_date: string;
  balance: {
    total: string;
  };
  total_ar?: string;
  facility: {
    id: number;
    name: string;
    code?: string;
  };
  contact?: {
    id: number;
    first_name: string;
    last_name: string;
    number: string;
  };
  info?: ResidentInfo;
}
export interface ResidentsRequest extends Pagination {
  current_page: number;
  data: SingleResident[];
}
export interface ResidentFilter {
  page: number;
  per_page: string;
  search: string;
}
export interface PaginationData {
  current_page: number;
  per_page: number;
}
export const enum PatientsStorageEnum {
  PAGINATION_DATA = 'patients-PaginationData',
  PATIENT_FILTER = 'patients-ResidentFilter',
  CARD_ORDER = 'cardOrder',
}
export abstract class ResidentData {
  abstract residentInfoFilter: {
    categories: string[];
    search: string;
  };
  abstract updateWorkflowTable: Subject<boolean>;
  abstract updateTaskTable: Subject<boolean>;
  abstract chooseResident: SingleResident;
  abstract residentFilter: ResidentFilter;
  abstract getResidentsData: BehaviorSubject<ResidentsRequest>;
  abstract cachedUrl: null | string;
  abstract getAllResidents(): Promise<Array<ResidentItem>>;
  abstract getResidents(): void;
  abstract getResidentsOnly(residentId?: string | number | null): Promise<Array<ResidentItem>>;
  abstract getResidentsWithBalances(residentId?: string | number | null): Promise<Array<ResidentItem>>;
  abstract getResidentsWithBuckets(residentId?: string | number | null): Promise<Array<ResidentItem>>;
  abstract getResidentBalance(resident: ResidentItem): Promise<Array<BalanceItem>>;
  abstract getResidentBucket(resident: ResidentItem): Promise<Array<BalanceBucketItem>>;
  abstract getResident(id): Promise<SingleResident>;
  abstract getResidentActivity(id): Promise<any>;
  abstract putResidentInfo(residentId: number, summary: { summary: string }): Promise<any>;
  abstract postResidentInfo(residentId: number, summary: { summary: string }): Promise<any>;
  abstract getResidentsWithFacility(id): Promise<ResidentItem>;
  abstract saveResident(data: SaveResident): Promise<any>;
  abstract getStorageKeyByName(name: PatientsStorageEnum): any;
  abstract saveStorageKeyByName(name: PatientsStorageEnum, data: any);
  abstract deleteStorageKeyByName(name: PatientsStorageEnum);
}
