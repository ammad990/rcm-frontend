import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ standalone: false, name: 'ngxSummary' })
export class SummaryPipe implements PipeTransform {

  transform(input: string, max_len: number = 15): string {
    if (!['null', null, ''].includes(input) && input.length >= max_len) {
      return input.slice(0, max_len) + '...';
    }
    return input;
  }
}
