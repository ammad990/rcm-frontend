import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges, OnDestroy,
  OnInit,
  Output, SimpleChanges, ViewChild,
} from '@angular/core';
import {UntypedFormControl} from '@angular/forms';
import {debounceTime, distinctUntilChanged} from 'rxjs/operators';
import {Subscription} from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-column-filter-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class ColumnFilterSearchComponent implements OnInit, OnDestroy {
  inputControl = new UntypedFormControl();
  inputControlSubscribe: Subscription;
  @Input() autoApply: boolean = false;
  @Input() searchString: string = null;
  @Output() onSearchInput: EventEmitter<string> = new EventEmitter<string>();
  @ViewChild('searchInput') searchInput: ElementRef;

  constructor() {
  }

  ngOnInit(): void {
    this.inputControl.setValue(this.searchString);
    this.inputControlSubscribe = this.inputControl.valueChanges.pipe(
      distinctUntilChanged(),
      debounceTime(this.autoApply ? 700 : 0),
    ).subscribe((value: string) => {
      this.onSearchInput.emit(value);
    });
    // this.searchInput.nativeElement.focus();
  }

  public focusSearchInput() {
    this.searchInput.nativeElement.focus();
  }

  ngOnDestroy(): void {
    this.inputControlSubscribe.unsubscribe();
  }

}
