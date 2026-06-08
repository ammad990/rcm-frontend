import { Component, ContentChild, EventEmitter, Input, OnChanges, OnInit, Output, TemplateRef, HostListener } from '@angular/core';
import { ColorObject, ColorPaletteObject } from '../../color-label/model';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ColorLabelService } from '../../../@core/mock/color-label.service';
import { ArDetails } from '../../../@core/data/ar-details';
import { ConnectionPositionPair } from '@angular/cdk/overlay';
import { MentionNoteService } from '../../../@core/mock/mention-note.service';
import { NbTabComponent } from '@nebular/theme';
import { CommonFunctions } from '../../../@core/data/common';
import { WorkflowData } from '../../../@core/data/workflow';

@Component({
  standalone: false,
  selector: 'ngx-bulk-update-color',
  templateUrl: './bulk-update-color.component.html',
  styleUrls: ['./bulk-update-color.component.scss'],
})
export class BulkUpdateColorComponent implements OnInit, OnChanges {
  @Input() bucketColor: string;
  @Input() label: string = 'Bulk update';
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
  tooltip: string = 'Bulk update amounts on the AR Aging at once.';
  @Input() colorList: Array<ColorObject> = [];
  @Output() onChangeColorLabel = new EventEmitter();
  @Output() onChangeColor = new EventEmitter();
  @ContentChild(TemplateRef) contentTemplate: TemplateRef<any>;
  @Output() onAddBulkNotes = new EventEmitter();
  @Output() onTriggerBulkWorkflow = new EventEmitter();
  public editMode: boolean = false;
  public reorderMode: boolean = false;
  public colorPaletteList: Array<Array<ColorPaletteObject>> = [];
  isOpen: boolean = false;
  filteredColorList: Array<ColorObject> = [];
  search: string = null;
  loading: boolean = true;
  selectedColorLabel: string;
  isBulkUpdating: boolean = true;
  overlayWidth: string = '32%';
  mentionNoteText: string;
  noteReadStatus: boolean;
  workflowDetail: string = '';
  workflowAttachedTo: string = '';
  workflowName: string = '';
  activeTab: string = '';
  disableClose: boolean = true;
  triggerWorkflowPermissions: boolean = true;
  public positions: ConnectionPositionPair[] = [
    {
      offsetY: 20,
      originX: 'center',
      originY: 'bottom',
      overlayX: 'center',
      overlayY: 'top',
    },
  ];

  constructor(
    public colorLabelService: ColorLabelService,
    private arDetailsService: ArDetails,
    private mentionNoteService: MentionNoteService,
    public commonService: CommonFunctions,
    public workflowService: WorkflowData,
  ) {}

  ngOnInit(): void {
    const currentUser = this.commonService.currentUser;
    this.triggerWorkflowPermissions = this.workflowService.getWorkflowTriggerPermissions(currentUser?.id);
    this.colorPaletteList = this.colorLabelService.colorPalette;
    if (this.colorList && this.colorList.length) this.markUsedColors();
  }

  ngOnChanges(): void {
    if (this.colorList && this.colorList.length) {
      this.colorLabelService.setLocalColorLabelList(this.colorList);
      this.markUsedColors();
      this.filteredColorList = this.colorList;
    }
  }

  btnOnEditAction() {
    this.editMode = !this.editMode;
    this.reorderMode = false;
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
    if (color.total_uses) {
      color.total_uses += 1;
    }
    this.decreaseCurrentColorTotalUses();
    this.bucketColor = color.hex_color;
    this.selectedColorLabel = color.label;
    if (color.hex_color === null) {
      this.onChangeColorLabel.emit(color);
      if (!this.mentionNoteText && !this.workflowName) {
        // if bulk note is not set
        this.tooltip = 'Bulk update amounts on the AR Aging at once.';
        this.isBulkUpdating = true;
        this.toggleClassBtnBulkUpdate();
      }
    }
    if (!this.isBulkUpdating) {
      // if bulk updating is active and user change the color
      this.onChangeColorLabel.emit(color);
    }
    this.colorLabelService.setLocalColorLabelList(this.colorList);
    this.arDetailsService.labelLoader = false;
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
    this.loading = false;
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

  setBulkUpdating() {
    if (this.isBulkUpdating) {
      this.isOpen = !this.isOpen;
      this.tooltip =
        'You are currently bulk updating amounts on the AR Aging. Click here to change or stop bulk updating.';
      if (this.bucketColor) {
        this.onChangeColorLabel.emit({ hex_color: this.bucketColor, label: this.selectedColorLabel });
      }
      if (this.mentionNoteText) {
        this.onAddBulkNotes.emit({text: this.mentionNoteText, readStatus: this.noteReadStatus});
      }
      if (this.workflowName) {
        this.onTriggerBulkWorkflow.emit({
          name: this.workflowName,
          detail: this.workflowDetail,
          association: this.workflowAttachedTo,
        });
      }
      this.isBulkUpdating = false;
      this.toggleClassBtnBulkUpdate();
    } else {
      this.isOpen = !this.isOpen;
      this.tooltip = 'Bulk update amounts on the AR Aging at once.';
      this.clearBulkNotes();
      this.clearSelectedWorkflow();
      this.btnOnChangeColorLabel({ hex_color: null, label: null });
    }
  }

  toggleClassBtnBulkUpdate() {
    const btnBulkUpdate: HTMLElement | null = document.querySelector('.bulk-update-menu');
    if (btnBulkUpdate !== null) {
      if (btnBulkUpdate.classList.contains('active')) {
        btnBulkUpdate.classList.remove('active');
      } else {
        if (this.bucketColor || this.mentionNoteText || this.workflowName) {
          btnBulkUpdate.classList.add('active');
        }
      }
    }
  }

  getNoteText(text) {
    this.mentionNoteText = text;
    if (!this.isBulkUpdating) {
      this.onAddBulkNotes.emit({text: this.mentionNoteText, readStatus: this.noteReadStatus});
    }
  }
  getNoteReadStatus(status) {
    this.noteReadStatus = status;
    this.onAddBulkNotes.emit({text: this.mentionNoteText, readStatus: this.noteReadStatus});
  }

  OnRemoveNote(text) {
    if (text === null) {
      this.clearBulkNotes();
      if (!this.bucketColor && !this.workflowName) {
        this.tooltip = 'Bulk update amounts on the AR Aging at once.';
        this.isBulkUpdating = true;
        this.toggleClassBtnBulkUpdate();
      }
    }
  }

  clearBulkNotes() {
    this.mentionNoteText = '';
    this.mentionNoteService.clear();
    this.onAddBulkNotes.emit(null);
  }
  OnRemoveReadStatus($event) {
    this.noteReadStatus = false;
    this.onAddBulkNotes.emit({text: this.mentionNoteText, readStatus: this.noteReadStatus});
  }

  getWorkflowData(workflowObj) {
    this.workflowName = workflowObj.selectedWorkflow;
    this.workflowAttachedTo = workflowObj.attachedTo;
    this.workflowDetail = workflowObj.workflowDetail;
    if (!this.isBulkUpdating) {
      // if bulk updating is active and user change the selected workflow
      this.onTriggerBulkWorkflow.emit({
        name: workflowObj.selectedWorkflow,
        detail: workflowObj.workflowDetail,
        association: workflowObj.attachedTo,
      });
    }
  }

  OnRemoveWorkflow(workflow) {
    if (workflow === null) {
      this.clearSelectedWorkflow();
      if (!this.bucketColor && !this.mentionNoteText) {
        this.tooltip = 'Bulk update amounts on the AR Aging at once.';
        this.isBulkUpdating = true;
        this.toggleClassBtnBulkUpdate();
      }
    }
  }

  clearSelectedWorkflow() {
    this.onTriggerBulkWorkflow.emit({ name: '', detail: '', association: '' });
    this.workflowName = '';
    this.workflowAttachedTo = '';
  }

  onTabChange(tab: NbTabComponent) {
    this.activeTab = tab.tabTitle;
  }
  @HostListener('document:keydown.escape', ['$event'])
  handleEscapeKey(event: KeyboardEvent) {
    if(!this.isOpen) return;
    if(this.commonService.getCustomTextLinkRef()) {
        return;
    }
    this.isOpen = false;
  }
}
