import { Observable } from 'rxjs';
export interface BOMFacilities {
  facility_id: number;
  facility_name: string;
  users_id: number;
  user_name: string;
  position_id: number;
}
export interface CommentsAllowed {
  id: number;
  name: string;
  code: string;
  comments_allowed: number;
}

export interface FacilityDetails {
  id: number;
  name: string;
  address?: string;
  npi?: string;
  tax_id?: string;
}

export abstract class FacilitiesData {
  abstract getFacilities(enabled?: boolean, all?: boolean): Observable<CommentsAllowed[]>;
  abstract getBomFacilities(): Observable<Array<BOMFacilities>>;
  abstract commentAllowed(params: string): Observable<any>;
  abstract getBomAbsent(): Promise<CommentsAllowed[]>;
  abstract getBillerAbsent(): Promise<CommentsAllowed[]>;
}
