export interface ChoiceDateItem {
  year: number | 'null';
  selected?: boolean;
  isOpen?: boolean;
  months: Array<ChoiceDateItemMonths>;
}

export interface ChoiceDateItemMonths {
  month: number;
  monthName: string;
  selected?: boolean;
  isOpen?: boolean;
  days: Array<ChoiceDateItemDays>;
}

export interface ChoiceDateItemDays {
  date: string;
  day?: string | number;
  selected?: boolean;
}
