export interface SortingElement {
  type: string;
  title: string;
  icon: string;
}

export interface ChoiceFilterElement {
  id: string;
  code: string;
  name: string;
  toShow: string;
  isChecked?: boolean;
}

export interface AmountFilterItem {
  type: string | null;
  title: string | null;
  value_from?: string;
  value_to?: string;
}

export interface DateFilterItem {
  type: string | null;
  title: string | null;
  value_from?: string | null;
  value_to?: string | null;
}
