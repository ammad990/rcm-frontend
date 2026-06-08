import { Injectable } from '@angular/core';

export interface MultiSelectTitles {
  multiple: string; all: string;
}
@Injectable({
  providedIn: 'root',
})
export class MultiSelectFilterService {

  constructor() { }
  setMultipleTitle(column?: any): MultiSelectTitles {
    if (column) {
      if (column.filter.multiple) {
        return column.filter.multiple;
      } else {
        const str = `${column.id}s`;
        return {
          multiple: str.charAt(0).toUpperCase() + str.slice(1),
          all: `All ${str}`,
        };
      }
    } else {
      return { multiple: `Selected`, all: `All selected`};
    }
  }
}
