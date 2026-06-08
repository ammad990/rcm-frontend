import { Observable } from 'rxjs';
export interface Position {
  id: number;
  name: string;
  one_per_facility: number;
  required_per_facility: number;
  popover: string;
  checkedValue?: number[];
}
export interface Role {
  id: number;
  name: string;
  positions: Array<Position>;
}
export abstract class RolesData {
  abstract getRoles(): Observable<Array<Role>>;
}
