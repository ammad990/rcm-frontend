export interface StaffItem {
  id: number;
  first_name: string;
  last_name: string;
  company: {
    id: number;
    external_id: number;
    name: string;
  };
}

export abstract class StaffData {
  abstract getStaffsAll(withDelete?: boolean): Promise<StaffItem[]>;
}
