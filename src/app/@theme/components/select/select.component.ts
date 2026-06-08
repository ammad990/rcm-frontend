import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input, OnChanges,
  OnDestroy,
  OnInit,
  Output, SimpleChanges,
  ViewChild,
} from '@angular/core';
import {UntypedFormControl} from '@angular/forms';
import {debounceTime, distinctUntilChanged} from 'rxjs/operators';
import {SelectItem} from './models';
import {ChoiceFilterElement} from '../../../exportComponents/column-filter/models';
import {Subject, Subscription} from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-select',
  templateUrl: './select.component.html',
  styleUrls: ['./select.component.scss'],
})
export class SelectComponent implements OnInit, AfterViewInit, OnDestroy, OnChanges {
  private subscriptions$ = new Subscription();
  private sliceIntervalId: any;
  @Input() placeholder: string = 'Select';
  @Input() choiceElements: ChoiceFilterElement[] = [];
  @Input() selectedChoiceElement: Array<string | number> = []; // ChoiceFilterElement->id
  @Input() preselect: boolean = true;
  @Input() maxDropdownHeight: number = 300;
  @Input() searchable: boolean = true;
  @Output() onChecked: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('searchInputChoice') searchInputChoice: ElementRef;
  @ViewChild('dropDownButton') dropDownButton: ElementRef;

  public isOpen: boolean = false;
  public contentWidth: number = 300;
  public searchControl: UntypedFormControl = new UntypedFormControl();
  public filteredChoiceElements: ChoiceFilterElement[] = [];
  public selectAll: boolean = false;
  public sliceFilteredChoiceElements: ChoiceFilterElement[] = [];

  public checkedChoiceElements: Subject<any> = new Subject<any>();


  constructor() {
  }


  ngOnInit(): void {
    this.filteredChoiceElements = this.choiceElements;

    this.presetSelectedChoice();

    this.searchChoiceElements();

    this.subscriptions$.add(
      this.checkedChoiceElements.pipe(distinctUntilChanged(), debounceTime(0)).subscribe(res => {
        this.onChecked.emit(res);
      }),
    );

    if (this.preselect && (!this.selectedChoiceElement || this.selectedChoiceElement.length === 0)) {
      this.filteredChoiceElements?.forEach((element) => {
        element.isChecked = true;
      });
      this.selectAll = true;
    }

    this.lazyLoadFilterChoice();
  }

  ngAfterViewInit(): void {
    if (this.searchInputChoice != undefined) {
      this.searchInputChoice.nativeElement.focus();
    }
    setTimeout(() => {
      this.contentWidth = this.dropDownButton.nativeElement.offsetWidth;
    });
  }

  ngOnDestroy() {
    clearInterval(this.sliceIntervalId);
    this.subscriptions$.unsubscribe();
    this.checkedChoiceElements.complete();
  }

  public onBackDropClick() {
    this.isOpen = false;
  }

  public openDropdown($event) {
    this.contentWidth = this.dropDownButton.nativeElement.offsetWidth;
    this.isOpen = true;
  }

  public ckBoxSelectAll($event: boolean) {
    if ($event) {
      this.filteredChoiceElements?.forEach(el => el.isChecked = true);
    } else {
      this.filteredChoiceElements?.forEach(el => el.isChecked = false);
    }
    this.checkedChoiceElements.next(this.choiceElements.filter(el => el.isChecked).map(el => el.id));
  }

  public onCheckedChange($event: boolean, id: string) {
    this.filteredChoiceElements.find(el => el.id == id).isChecked = $event;
    this.checkedChoiceElements.next(this.choiceElements.filter(el => el.isChecked).map(el => el.id));
    this.checkSelectAll();
  }

  private searchChoiceElements() {
    this.subscriptions$.add(
      this.searchControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(400)).subscribe(res => {
        this.filteredChoiceElements = this.choiceElements.filter(item =>
          item.toShow.toLowerCase().includes(res.toLowerCase()),
        );
        this.checkSelectAll();
        this.lazyLoadFilterChoice();
      }),
    );
  }

  private lazyLoadFilterChoice() {
    this.sliceFilteredChoiceElements = [];
    let start = 0;
    let end = start + 200;
    this.sliceFilteredChoiceElements.push(...this.filteredChoiceElements?.slice(start, end));
    start = end;
    this.sliceIntervalId = setInterval(() => {
      end = start + 200;
      if (this.filteredChoiceElements?.length === this.sliceFilteredChoiceElements?.length) {
        clearInterval(this.sliceIntervalId);
      }
      this.sliceFilteredChoiceElements.push(...this.filteredChoiceElements?.slice(start, end));
      start = end;
    }, 200);
  }

  private presetSelectedChoice() {
    if (this.selectedChoiceElement)
      this.selectedChoiceElement.forEach(id => {
        const filterChoiceElement = this.filteredChoiceElements.find(elem => elem.id == id);
        if (filterChoiceElement) {
          filterChoiceElement.isChecked = true;
        }
      });
  }

  private checkSelectAll() {
    if (this.choiceElements.filter(el => el.isChecked).length === this.choiceElements.length) {
      this.selectAll = true;
    } else {
      this.selectAll = false;
    }
  }

  public getLabelFromId(ids: Array<string | number>, property: string = 'toShow') {
    const properties = ids.map(id => {
      const item = this.choiceElements.find(obj => obj.id === id);
      return item ? item[property] : undefined;
    }).filter(propertyValue => propertyValue !== undefined);

    return properties.length > 0 ? properties.join(', ') : undefined;

  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.choiceElements && !changes.choiceElements.firstChange) {
      this.filteredChoiceElements = this.choiceElements;
      if (this.preselect && (!this.selectedChoiceElement || this.selectedChoiceElement.length === 0)) {
        this.filteredChoiceElements?.forEach((element) => {
          element.isChecked = true;
        });
        this.selectAll = true;
      }
      this.lazyLoadFilterChoice();
    }
  }
}
