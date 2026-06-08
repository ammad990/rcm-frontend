import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: false,
  name: 'splithtml',
})
export class SplithtmlPipe implements PipeTransform {

  transform(value: string): any {
    return value.replace(/<.*?>/g, ''); // replace tags
  }

}
