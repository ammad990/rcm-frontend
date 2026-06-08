import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: false,
  name: 'dateAgo',
})
export class DateAgoPipe implements PipeTransform {
  transform(value: any, ...args: any[]): any {
    if (value) {
      const seconds = Math.floor((Date.now() - Date.parse(value)) / 1000);
      if (seconds < 60) {
        return 'Just now';
      } // less than 60 seconds ago will show as 'Just now'
      const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60,
      };
      let counter;
      for (const i in intervals) {
        if (seconds >= intervals[i]) {
          counter = Math.floor(seconds / intervals[i]);
          return counter + ' ' + i + (counter > 1 ? 's' : '') + ' ago';
        }
      }
    }
    return value;
  }
}
