import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';
import { NbPopoverDirective } from '@nebular/theme';
import { Subject, Subscription } from 'rxjs';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

@Component({
  standalone: false,
  selector: 'ngx-choose-facility',
  templateUrl: './choose-facility.component.html',
  styleUrls: ['./choose-facility.component.scss'],
})
export class ChooseFacilityComponent implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() draggable: boolean;
  @Input() facilities;
  @Input() checkedFacilities;
  @Input() disabledFacilities;
  @Input() btnTitle: { title: string; multiple: string; all: string };
  @Input() textMuted: boolean;
  @Input() shouldTruncate = false;
  @Input() view: 'button' | 'input' = 'button';
  @Input() loading: boolean = false;
  @Input() popoverPlacement: 'top' | 'bottom' | 'left' | 'right' = 'bottom';
  @Output() onChecked: EventEmitter<any> = new EventEmitter<any>();
  @Output() onDragend: EventEmitter<number[]> = new EventEmitter<[]>();
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @Input() disableAllFacilities: boolean = false;
  placeholder: string;
  onCheckedFacilities;
  inputControl = new UntypedFormControl();
  buttonTitle: string;
  showFacilities;
  $checkedFacilities: Subject<any> = new Subject();
  constructor() {}

  ngOnInit(): void {
    this.showFacility(this.facilities);
    this.subscriptions$.add(
      this.$checkedFacilities.pipe(debounceTime(1000)).subscribe(res => {
        this.buttonTitleContent();
        this.onChecked.next(this.checkedFacilities);
      }),
    );
    this.subscriptions$.add(
      this.inputControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(300)).subscribe((value: string) => {
        if (value) {
          this.showFacilities = this.facilities
            .filter(i => `${i.name} (${i.code})`.toLowerCase().includes(value.toLowerCase()))
            .map(fac => {
              fac.toShow = fac.name + (fac.code ? ' (' + fac.code + ')' : '');
              return fac;
            });
          this.filterFn(value);
        } else {
          this.showFacilities = this.facilities.map(fac => {
            fac.toShow = fac.name + (fac.code ? ' (' + fac.code + ')' : '');
            return fac;
          });
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (
      changes.facilities &&
      changes.facilities.previousValue &&
      JSON.stringify(changes.facilities.previousValue) !== JSON.stringify(changes.facilities.currentValue)
    ) {
      this.showFacility(changes.facilities.currentValue);
      const toChecked = [];
      changes.facilities.currentValue.forEach(fac => {
        if (this.checkedFacilities && this.checkedFacilities.includes(fac.id)) {
          toChecked.push(fac.id);
        }
      });
      this.checkedFacilities = [...toChecked];
      this.$checkedFacilities.next(this.checkedFacilities);
    }
  }

  escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  private filterFn(value: string): string[] {
    const filterValue = value ? value.toLowerCase() : '';
    const returnArray = this.showFacilities.filter(optionValue =>
      optionValue['toShow'].toLowerCase().includes(filterValue),
    );
    value = this.escapeRegExp(value);
    const reg = new RegExp('(' + value.split(/\\?[\s().*-]+/).join(')(?=.*') + ')', 'gi');
    returnArray.forEach(option => {
      option['toShow'] = option['toShow'].replace(reg, '<b>$1</b>');
    });
    return returnArray;
  }
  searchAll($event) {
    this.checkedFacilities = null;
    if ($event) {
      this.showFacilities.forEach(i => {
        if (this.disabledFacilities && this.disabledFacilities.includes(i.id)) {
        } else {
          if (this.checkedFacilities && Array.isArray(this.checkedFacilities)) {
            this.checkedFacilities.push(i.id);
          } else {
            this.checkedFacilities = [i.id];
          }
        }
      });
    }
    this.buttonTitleContent();
    const filteredFacilities = this.checkedFacilities ? this.checkedFacilities : [];
    this.onChecked.next(filteredFacilities);
  }
  onCheckboxClick($event, id) {
    if ($event) {
      this.checkedFacilities = this.checkedFacilities ? [id, ...this.checkedFacilities] : [id];
    } else {
      if (this.checkedFacilities) {
        this.checkedFacilities = this.checkedFacilities.filter(i => i !== id);
      }
    }
    this.$checkedFacilities.next(this.checkedFacilities);
  }
  isChecked(id) {
    if (this.checkedFacilities) {
      return this.checkedFacilities.includes(id);
    }
    return false;
  }
  isDisabled(id) {
    if (this.disableAllFacilities) {
      return true;
    }
    if (this.disabledFacilities) {
      return this.disabledFacilities.includes(id);
    }
    return false;
  }
  isAllChecked() {
    if (this.checkedFacilities) {
      if (this.facilities.length === this.showFacilities.length) {
        return this.facilities.length === this.checkedFacilities.length;
      } else {
        for (const facility of this.showFacilities) {
          if (this.checkedFacilities.some(i => i === facility.id)) {
          } else {
            return false;
          }
        }
        return true;
      }
    }
    return false;
  }
  buttonTitleContent() {
    this.placeholder = this.btnTitle ? this.btnTitle.title : 'facility';
    if (!this.checkedFacilities || this.checkedFacilities.length === 0) {
      this.buttonTitle = this.btnTitle ? this.btnTitle.title : 'Choose Facility';
    } else {
      if (this.checkedFacilities.length === 1) {
        const facility = this.facilities.find(i => i.id === this.checkedFacilities[0]);
        this.buttonTitle = `${facility.name} ${facility.code ? '(' + facility.code + ')' : ''}`;
      }
      if (this.checkedFacilities.length > 1) {
        this.buttonTitle = `${this.checkedFacilities.length} ${this.btnTitle ? this.btnTitle.multiple : 'FACILITIES'}`;
      }
      if (this.facilities.length === this.checkedFacilities.length) {
        this.buttonTitle = this.btnTitle ? this.btnTitle.all : 'ALL FACILITIES';
      }
    }
  }
  toggleShowPassword() {
    this.inputControl.setValue(null);
    this.textSearch.nativeElement.focus();
  }
  popoverChange($event) {
    if ($event.isShown) {
      setTimeout(() => this.textSearch.nativeElement.focus(), 0);
    }
  }
  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    this.showFacilities.forEach((item, index) => (item.order = index));
    this.onDragend.next(this.showFacilities.map(i => i.id));
  }
  showFacility(values) {
    if (values) {
      if (values.some(i => i.enabled !== undefined)) {
        this.facilities = values.filter(fas => !!fas.enabled);
      }
      this.showFacilities = values.map(fac => {
        fac.toShow = fac.name + (fac.code ? ' (' + fac.code + ')' : '');
        return fac;
      });
      this.onCheckedFacilities = values.filter(
        i => this.checkedFacilities && this.checkedFacilities.some(id => id === i.id),
      );
      this.buttonTitleContent();
    }
  }

  get truncatedTitle() {
    const textLength = this.buttonTitle.length;
    if (this.shouldTruncate && textLength > 15) {
      return `${this.buttonTitle.substring(0, 12)} ...`;
    } else {
      return this.buttonTitle;
    }
  }
}
