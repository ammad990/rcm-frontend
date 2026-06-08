import {Component, Input, OnInit, Output, EventEmitter, ViewChild} from '@angular/core';
import {ColorObject, ColorPaletteObject} from '../model';
import {ColorLabelService} from '../../../@core/mock/color-label.service';
import {NbPopoverDirective} from '@nebular/theme';

@Component({
  standalone: false,
  selector: 'ngx-color-editor',
  templateUrl: './color-editor.component.html',
  styleUrls: ['./color-editor.component.scss'],
})
export class ColorEditorComponent implements OnInit {
  @Input() color: ColorObject;
  @Input() draggable: boolean = false;
  @Input() colorPickerList: Array<Array<ColorPaletteObject>> = [];
  @Input() usedColors: Array<string> = [];
  @Input() disabledText?: string;
  @Output() onDeleteColor = new EventEmitter<string>();
  @Output() onLabelChange = new EventEmitter<string>();
  @Output() onColorChange = new EventEmitter<string>();
  @ViewChild(NbPopoverDirective) popover;

  bucketColor: string;

  constructor(public colorService: ColorLabelService) {
  }

  ngOnInit(): void {
  }

  btnOnDeleteColorAction(color) {
    this.onDeleteColor.emit(color);
  }

  inputLabelChange() {
    this.onLabelChange.emit(JSON.stringify(this.color));
  }

  onChangeBucketColor(color: ColorPaletteObject) {
    if (!color.used) {
      this.color['old_color'] = this.color.hex_color;
      this.color.hex_color = color.hex_color;
      this.bucketColor = color.hex_color;
      this.onColorChange.emit(JSON.stringify(color));
      this.popover.hide();
    }
  }
}
