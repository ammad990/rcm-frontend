import { Pipe, PipeTransform } from '@angular/core';
import { SafeHtml, DomSanitizer } from '@angular/platform-browser';

@Pipe({ standalone: false, name: 'ngxHighlight' })
export class HighlightPipe implements PipeTransform {

  constructor(private sanitizer: DomSanitizer) {}

  transform(input: string, text: string = ''): SafeHtml {
    if (input === null) input = '';
    let result = input;
    if (text !== '') {
      const reg = new RegExp('(' + text + ')', 'gi');
      result = input.replace(reg, '<b>$1</b>');
    }
    return this.sanitizer.bypassSecurityTrustHtml(result);
  }
}
