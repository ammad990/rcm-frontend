import { Pipe, PipeTransform } from '@angular/core';
import * as moment from 'moment-timezone';

@Pipe({ standalone: false, name: 'toLocalTz' })
export class ToLocalTimezonePipe implements PipeTransform {
  transform(date, format = ''): string {
    if (date) {
      let myFormat;
      let formatToShow;
      if (format !== '') {
        myFormat = format + 'ZZ';
        formatToShow = format;
      } else {
        myFormat = 'dd MM/DD/YYYY hh:mma ZZ';
        formatToShow = 'ddd MM/DD/YYYY hh:mma';
      }
      const currentTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return moment(date + '-0000', myFormat)
        .tz(currentTimezone)
        .format(formatToShow);
    }

    return date;
  }
}
