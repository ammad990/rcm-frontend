import {Directive, ElementRef, Input, OnChanges} from '@angular/core';

@Directive({
  standalone: false,
  selector: '[ngxColorize]',
})
export class ColorizeDirective implements OnChanges {
  @Input() ngxColorize: string;

  private styles = {
    'min-width': '40px',
    'border': '1px solid #e3e2e294',
    'font-size' : '15.34px',
  };

  constructor(private el: ElementRef) {
  }

  ngOnChanges() {
    if (this.ngxColorize) {
      const regex = /\['(.*?)',\s*'(.*?)'\]/g; // detect this example ['Label Name', '#color'] from ngxColorize string
      const replacedHtml = this.ngxColorize.replace(regex, (match, p1, p2) => {
        const isLight = this.isLightColor(p2);
        const fontColor = isLight ? 'black' : 'white';
        const styleString = `background-color: ${p2}; color: ${fontColor};`;
        const styles = Object.keys(this.styles).map(key => `${key}: ${this.styles[key]};`).join('');
        return `<span style="${styleString} ${styles}" class="badge">${p1 ? p1 : '&nbsp;'}</span>`;
      });
      this.el.nativeElement.innerHTML = replacedHtml;
    }
  }

  private isLightColor(color) {
    const rgb = this.getRGBColor(color);
    const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
    return brightness > 128;
  }

  private getRGBColor(color) {
    const hex = color.replace('#', '');
    return {
      r: parseInt(hex.substr(0, 2), 16),
      g: parseInt(hex.substr(2, 2), 16),
      b: parseInt(hex.substr(4, 2), 16),
    };
  }

}
