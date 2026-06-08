import {Component, EventEmitter, Input, Output} from '@angular/core';
import {ColorLabelService} from '../../../@core/mock/color-label.service';
import {ColorPaletteObject} from '../../color-label/model';

@Component({
  standalone: false,
  selector: 'ngx-column-filter-color-filter',
  templateUrl: './color-filter.component.html',
  styleUrls: ['./color-filter.component.scss'],
})
export class ColorFilterComponent {

  // Color Block
  @Input() showColorFilter: boolean = false;
  @Input() selectedColorLabel: string;
  @Output() onChangeColorLabel: EventEmitter<any> = new EventEmitter<any>();

  colorLabelList: Array<ColorPaletteObject>;

  constructor(private colorLabelService: ColorLabelService) {
  }

  public setColorLabel() {
    this.colorLabelList = this.colorLabelService.getLocalColorLabelList();
  }

  public async onClickColorLabel($event: ColorPaletteObject) {
    this.selectedColorLabel = $event.hex_color;
    await this.onChangeColorLabel.emit($event);
  }

}
