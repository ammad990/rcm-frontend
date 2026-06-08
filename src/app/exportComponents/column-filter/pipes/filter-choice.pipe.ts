import {Pipe, PipeTransform} from '@angular/core';
import {ChoiceFilterElement} from '../models';

@Pipe({
  standalone: false,
  name: 'filterChoice',
})
export class FilterChoicePipe implements PipeTransform {

  transform(value: ChoiceFilterElement[], ...args: string[]): ChoiceFilterElement[] {
    if (value)
      value.map(el => {
        let toShow = '';
        args.forEach(arg => {
          if (el[arg] !== undefined) {
            toShow += el[arg];
          } else {
            toShow += arg;
          }
        });
        el.toShow = toShow;
      });
    return value;
  }

}
