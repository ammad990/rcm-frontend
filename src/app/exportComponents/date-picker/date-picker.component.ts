import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-date-picker',
  templateUrl: './date-picker.component.html',
  styleUrls: ['./date-picker.component.scss'],
})
export class DatePickerComponent implements OnInit {
  @Input() colorPickerOnly: boolean;
  @Input() color = '#ffffff';
  @Output() bucketColorChange = new EventEmitter();
  colorPickerList = [
    ['#980000', '#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff', '#4a86e8', '#0000ff', '#9900ff', '#ff00ff'],
    ['#E6B8AF', '#f4cccc', '#fce5cd', '#ffecb4', '#d9ead3', '#d0e0e3', '#c9daf8', '#CFE2F3', '#d9d2e9', '#ead1dc'],
    ['#dd7e6b', '#fea8a8', '#f9cb9c', '#ffe683', '#b6d7a8', '#a2c4c9', '#a4c2f4', '#75ccff', '#b4a7d6', '#d5a6bd'],
    ['#cc4125', '#e96d81', '#f6b26b', '#facc15', '#a1d434', '#76a5af', '#6d9eeb', '#6aa8e7', '#8e7cc3', '#c27ba0'],
    ['#a61c00', '#c43056', '#f7ab3e', '#f1c232', '#5ec159', '#44818e', '#3c78d8', '#276fd8', '#674ea7', '#a64d79'],
    ['#85200d', '#990000', '#b45f06', '#bf9000', '#35915f', '#14505c', '#1155cc', '#0b5394', '#361c75', '#741c47'],
    ['#5b0f00', '#660000', '#783f04', '#7f6000', '#274E14', '#0d343d', '#1c4487', '#073763', '#20124d', '#4c1130'],
    ['#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#cccccc', '#d9d9d9', '#efefef', '#f3f3f3'],
  ];

  constructor() { }
  bucketColor = '#ffffff';
  ngOnInit(): void {
    this.bucketColor = this.cloneColor(this.color);
  }
  cloneColor(str): string {
    return ('_' + str).slice(1);
  }
  onChangeBucketColor($event) {
    this.bucketColor = $event === this.bucketColor ? null : $event;
    this.bucketColorChange.emit(this.bucketColor);
  }

  hexIsDark(color): boolean {
    if (color != null) {
      const hex = color.replace('#', '');
      const c_r = parseInt(hex.substring(0, 0 + 2), 16);
      const c_g = parseInt(hex.substring(2, 2 + 2), 16);
      const c_b = parseInt(hex.substring(4, 4 + 2), 16);
      const brightness = ((c_r * 299) + (c_g * 587) + (c_b * 114)) / 1000;
      return brightness < 155;
    }
    return false;
  }
}
