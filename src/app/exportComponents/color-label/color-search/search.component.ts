import {AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild} from '@angular/core';
import {UntypedFormControl} from '@angular/forms';
import {debounceTime, distinctUntilChanged} from 'rxjs/operators';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-color-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchColorComponent implements OnInit, AfterViewInit, OnDestroy {
  private subscriptions$ = new Subscription();
  searchControl = new UntypedFormControl();
  @Input() setValue: string;
  @ViewChild('tableSearchInput') tableSearchInput: ElementRef;
  @Output() onSearch: EventEmitter<string> = new EventEmitter<string>();
  constructor() { }

  ngOnInit(): void {
    this.subscriptions$.add(
      this.searchControl.valueChanges.pipe(debounceTime(500), distinctUntilChanged()).subscribe((value: string) => {
        if (value) {
          this.onSearch.emit(value.trim());
        } else {
          this.onSearch.emit('');
        }
      }),
    );
    this.searchControl.setValue(this.setValue);
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngAfterViewInit() {
    setTimeout(() => this.tableSearchInput.nativeElement.focus(), 0);
  }
  toggleShowPassword() {
    this.searchControl.setValue('');
    this.tableSearchInput.nativeElement.focus();
  }
}
