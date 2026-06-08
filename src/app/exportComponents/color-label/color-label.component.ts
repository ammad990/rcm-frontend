import { Component, ContentChild, EventEmitter, Input, OnChanges, OnInit, Output, TemplateRef } from '@angular/core';
import { ColorObject, ColorPaletteObject } from './model';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ColorLabelService } from '../../@core/mock/color-label.service';
import { ArDetails } from '../../@core/data/ar-details';

@Component({
  standalone: false,
  selector: 'ngx-color-label',
  templateUrl: './color-label.component.html',
  styleUrls: ['./color-label.component.scss'],
})
export class ColorLabelComponent implements OnInit, OnChanges {
  @Input() bucketColor: string;
  @Input() label: string = 'Add a label';
  @Input() readonly: boolean = false;
  @Input() selectMode: boolean = false;
  @Input() enableHeader: boolean = false;
  @Input() disabled: boolean = false;
  @Input() disabledText: string | null = null;
  @Input() showResetButton: boolean = false;
  /**
   * By providing tooltip via input
   * default tooltip behavior will be postponed
   * it will also impact the default label behavior
   */
  @Input() tooltip: string = null;
  @Input() colorList: Array<ColorObject> = [];
  @Output() onChangeColorLabel = new EventEmitter();
  @Output() onChangeColor = new EventEmitter();
  @Output() onApplyAction = new EventEmitter();
  @ContentChild(TemplateRef) contentTemplate: TemplateRef<any>;

  public editMode: boolean = false;
  public reorderMode: boolean = false;
  public colorPaletteList: Array<Array<ColorPaletteObject>> = [];
  isOpen: boolean = false;

  filteredColorList: Array<ColorObject> = [];
  search: string = null;

  constructor(
    public colorLabelService: ColorLabelService,
    public arDetailsService: ArDetails,
  ) {}

  ngOnInit(): void {
    this.colorPaletteList = this.colorLabelService.colorPalette;
    if (this.colorList && this.colorList.length) this.markUsedColors();
  }

  ngOnChanges(): void {
    if (this.colorList && this.colorList.length) {
      this.colorLabelService.setLocalColorLabelList(this.colorList);
      const color = this.colorList.find(el => el.hex_color == this.bucketColor);
      if (color) {
        this.label = ['null', null, ''].includes(color.label) ? 'Add a label' : color.label;
      } else {
        this.label = 'Add a label';
      }
      this.markUsedColors();
      this.filteredColorList = this.colorList;
    }
  }

  btnOnEditAction() {
    this.editMode = !this.editMode;
    this.reorderMode = false;
    setTimeout(() => {
      if (!this.editMode) {
        this.onApplyAction.emit({ editMode: this.editMode, reorderMode: this.reorderMode });
      }
    }, 50);
  }

  btnOnAddNewColorAction() {
    const colors = [].concat(...this.colorPaletteList.map(innerArray => innerArray.filter(item => !item.used)));
    const randomIndex = Math.floor(Math.random() * colors.length);

    this.colorLabelService
      .saveColorLabel({
        hex_color: colors[randomIndex].hex_color,
        label: null,
      })
      // Intentionally not capturing subscription:
      // mutating HTTP request must run to completion; do not cancel on component destroy
      // eslint-disable-next-line rxjs/no-ignored-subscription
      .subscribe(res => {
        this.colorList.push(res);
        this.markUsedColors();
      });

    this.colorLabelService.setLocalColorLabelList(this.colorList);
  }

  btnOnDeleteColorAction(color: ColorObject) {
    if (!color.total_uses) {
      this.colorList.splice(this.colorList.indexOf(color), 1);
      // Intentionally not capturing subscription:
      // mutating HTTP request must run to completion; do not cancel on component destroy
      // eslint-disable-next-line rxjs/no-ignored-subscription
      this.colorLabelService.deleteColorLabel(color).subscribe();
      if (color.hex_color == this.bucketColor) {
        this.bucketColor = '#ffffff';
        this.label = null;
      }
      this.markUsedColors();
    }
  }

  updateColor(color) {
    if (color.old_color == this.bucketColor) this.bucketColor = color.hex_color;
    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.colorLabelService.updateColorLabel(color).subscribe(res => {
      this.colorList[this.colorList.indexOf(color)] = color;
      this.markUsedColors();
    });
    this.colorLabelService.setLocalColorLabelList(this.colorList);
    this.onChangeColor.emit({ old_color: color.old_color, color: color.hex_color });
  }

  updateColorLabel(color: ColorObject) {
    if (color.hex_color == this.bucketColor) this.label = color.label;
    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.colorLabelService.updateColorLabel(color).subscribe(res => {
      this.colorList[this.colorList.indexOf(color)] = color;
      this.markUsedColors();
      this.onApplyAction.emit({ editMode: this.editMode, reorderMode: this.reorderMode });
    });
    this.colorLabelService.colorLabelUpdate.next({ label: color.label, color: color.hex_color });
  }

  btnOnChangeColorLabel(color: ColorObject) {
    if (this.selectMode) {
      const emitColor = this.bucketColor === color.hex_color ? null : color.hex_color;
      this.onChangeColorLabel.emit({ hex_color: emitColor, label: color.label });
      return;
    }
    if (this.tooltip) {
      this.arDetailsService.labelLoader = true;
    } else {
      this.arDetailsService.colorLoader = true;
    }
    this.label = ['null', null, ''].includes(color.label) ? 'Add a label' : color.label;
    color.total_uses += 1;
    this.decreaseCurrentColorTotalUses();
    this.bucketColor = color.hex_color;
    this.onChangeColorLabel.emit(color);
    this.colorLabelService.setLocalColorLabelList(this.colorList);
    this.isOpen = false;
    this.arDetailsService.labelLoader = false;
    this.arDetailsService.colorLoader = false;
  }

  drop($event: CdkDragDrop<Array<ColorObject>, any>) {
    // TODO: put request to store reorder positions
    moveItemInArray(this.colorList, $event.previousIndex, $event.currentIndex);
    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.colorLabelService.reorderColorLabel(this.colorList).subscribe();
  }

  onBackDropClick() {
    this.isOpen = false;
    this.editMode = false;
    this.reorderMode = false;
  }

  protected getWidth() {
    try {
      let width = Math.ceil(this.filteredColorList.length / 6) * 170;
      if (this.editMode) {
        width = Math.ceil((this.filteredColorList.length + 1) / 6) * 170;
      }
      if (this.reorderMode) {
        width = 170;
      }
      return width;
    } catch (e) {
      return 170;
    }
  }

  /**
   * Mark color use if it's use in the color label
   * @private
   */
  private markUsedColors() {
    this.colorPaletteList = this.colorPaletteList.map(subArray =>
      subArray.map(color => {
        const paletteColor = this.colorList.find(el => el.hex_color == color.hex_color);
        if (paletteColor) {
          // prettier-ignore
          color.label = paletteColor.label
            ? `In use: ${paletteColor.label}`
            : 'In use: but you haven\'t assigned a label for the color';
          color.used = true;
        } else {
          color.used = false;
        }
        return color;
      }),
    );
  }

  /**
   * Decrees current color total uses if it used before
   * @private
   */
  private decreaseCurrentColorTotalUses() {
    const currentColor = this.colorList.find(el => el.hex_color == this.bucketColor);
    if (currentColor) {
      this.colorList[this.colorList.indexOf(currentColor)].total_uses -= 1;
    }
  }

  onSearch($event) {
    this.search = $event;
    if ($event !== null) {
      if ($event == '') {
        this.filteredColorList = this.colorList;
      } else {
        this.filteredColorList = this.colorList.filter(cl => cl.label?.toLowerCase().includes($event.toLowerCase()));
      }
    }
  }
}
