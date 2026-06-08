import {
  Component,
  ElementRef,
  EventEmitter,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { UntypedFormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UserData } from '../../../../@core/data/users';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-text-filter',
  templateUrl: './text-filter.component.html',
  styleUrls: ['./text-filter.component.scss'],
})
export class TextFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  inputControl = new UntypedFormControl();
  delay = 300;
  @ViewChild('textSearch') textSearch: ElementRef;
  @Output() filter: EventEmitter<string> = new EventEmitter();
  constructor(private service: UserData) {
    super();
  }

  ngOnInit(): void {
    this.inputControl.setValue(this.service.userListFilter[this.column.id]);
    this.subscriptions$.add(
      this.inputControl.valueChanges
        .pipe(distinctUntilChanged(), debounceTime(this.delay))
        .subscribe((value: string) => {
          this.filter.emit(value);
        }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges) {}
  toggleShowPassword() {
    this.inputControl.setValue('');
    this.textSearch.nativeElement.focus();
  }
}
