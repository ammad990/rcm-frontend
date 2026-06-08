  import { Component,
          OnInit,
          Input,
          ElementRef,
          ContentChildren,
          QueryList,
          Output,
          EventEmitter,
          Renderer2,
          SimpleChanges,
          OnChanges,
          AfterViewInit,
          OnDestroy,
          AfterContentInit } from '@angular/core';
  import { NbComponentOrCustomStatus,
          NbComponentSize,
          NbOptionComponent,
          NbPosition,
          NbScrollStrategies,
          NbSelectCompareFunction } from '@nebular/theme';
  import { merge, Subject} from 'rxjs';
  import {catchError, startWith, switchMap, takeUntil} from 'rxjs/operators';
  import { CommonFunctions } from '../../@core/data/common';

  @Component({
  standalone: false,
    selector: 'ngx-custom-select',
    templateUrl: './custom-select.component.html',
    styleUrls: ['./custom-select.component.scss'],
  })
  export class CustomSelectComponent implements OnInit, OnChanges, AfterViewInit, AfterContentInit, OnDestroy {

    @Input() size: NbComponentSize = 'medium';
    @Input() disabled = false;
    @Input() selectionModel: any = [];
    @Input() optionsListClass = '';
    @Input() placeholder = '';
    @Input() selected = '';
    @Input() dataModel = [];
    @Input() multiple = false;
    @Input() status: NbComponentOrCustomStatus = 'basic';
    @Input() scrollStrategy: NbScrollStrategies = 'block';
    @Output() selectedChange: EventEmitter<any> = new EventEmitter();
    @Output() selectReport: EventEmitter<any> = new EventEmitter();
    shouldShow = false;

    @Input()
    get compareWith(): NbSelectCompareFunction {
      return this._compareWith;
    }
    set compareWith(fn: NbSelectCompareFunction) {
      if (typeof fn !== 'function') {
        return;
      }

      this._compareWith = fn;
    }
    protected _compareWith: NbSelectCompareFunction = (v1: any, v2: any) => v1 === v2;

    protected destroy$ = new Subject<void>();

    /**
     * Function passed through control value accessor to propagate changes.
     * */
    protected onChange: Function = () => {};

    clickSubscriptions;

    @ContentChildren(NbOptionComponent, { descendants: true }) options: QueryList<NbOptionComponent>;
    overlayPosition: NbPosition = NbPosition.BOTTOM;

    get optionsWidth(): number {
      return this.hostWidth;
    }

    get hostWidth(): number {
      return this.hostRef.nativeElement.getBoundingClientRect().width;
    }


    constructor(
      protected hostRef: ElementRef<HTMLElement>,
      protected renderer: Renderer2,
      protected commonFunctions: CommonFunctions,
      ) { }

    ngOnDestroy(): void {
      this.clickSubscriptions?.unsubscribe();
      this.destroy$.next();
      this.destroy$.complete();
    }

    ngOnInit(): void {
    }

    show() {
      this.shouldShow = true;

      if (!this.clickSubscriptions) {
        this.clickSubscriptions = this.commonFunctions.documentClicked.subscribe(target => this.onClick(target));
      }

      if (this.selectionModel.length) {
        setTimeout(() => {
          this.selectionModel[0].focus();
        }, 200);
      }
    }

    protected setActiveOption() {
      this.selectionModel?.forEach(selection => selection.select());
    }

    toggle() {
      this.shouldShow ? this.hide() : this.show();
    }

    ngOnChanges(changes: SimpleChanges): void {

      if (changes['dataModel']) {
        setTimeout(() => {
          if (this.options) {
            this.loadData();
          }
        }, 400);
      }
    }

    protected isClickedWithinComponent(target) {
      return this.hostRef.nativeElement === target || this.hostRef.nativeElement.contains(target);
    }

    get selectButtonClasses(): string[] {
      const classes = [this.status, this.size];

      if (!this.selectionModel.length) {
        classes.push('placeholder');
      }
      if (!this.selectionModel.length && !this.placeholder) {
        classes.push('empty');
      }
      if (this.shouldShow) {
        classes.push('open');
      }


      return classes;
    }

    get selectionView() {
      if (this.selectionModel.length > 1) {
        return this.selectionModel.map((option: NbOptionComponent) => option.content).join(', ');
      }

      return this.selectionModel[0].content;
    }

    hide() {
      if (this.shouldShow) {
        this.shouldShow = false;
        this.clickSubscriptions?.unsubscribe();
        this.clickSubscriptions = undefined;
      }
    }

    ngAfterContentInit() {
      const selectionModel = this.options.find(option => option.value == this.selected );
      if (selectionModel)
        this.selectionModel = [selectionModel];
    }

    ngAfterViewInit() {
      this.loadData();
    }

    loadData() {
          const selectionModel = this.options.find(option => option.value == this.selected );
          if (selectionModel)
          this.selectionModel = [selectionModel];

          this.subscribeOnOptionClick();
          this.setActiveOption();
    }

    protected subscribeOnOptionClick() {
      this.options.changes
        .pipe(
          startWith(this.options),
          switchMap((options: QueryList<NbOptionComponent>) => {
            return merge(...options.map((option) => option.click));
          }),
          takeUntil(this.destroy$),
          catchError(error => {
            return [];
          }),
        )
        // Disable no-ignored-subscription as another unsubscribe strategy is used here
        // eslint-disable-next-line rxjs/no-ignored-subscription
        .subscribe((clickedOption: NbOptionComponent) => this.handleOptionClick(clickedOption));
    }


    protected handleOptionClick(option: NbOptionComponent) {
      if (option.value == null) {
        this.reset();
      } else {
        this.selectOption(option);
      }
    }

    protected reset() {
      this.selectionModel.forEach((option: NbOptionComponent) => option.deselect());
      this.selectionModel = [];
      this.hide();
      this.hostRef.nativeElement.focus();
      this.emitSelected(this.multiple ? [] : null);
    }

    protected emitSelected(selected) {
      this.onChange(selected);
      this.selectedChange.emit(selected);
    }

    /**
     * Determines how to select option as multiple or single.
     * */
    protected selectOption(option: NbOptionComponent) {
      if (this.multiple) {
        this.handleMultipleSelect(option);
      } else {
        this.handleSingleSelect(option);
      }
    }

    /**
     * Select single option.
     * */
    protected handleSingleSelect(option: NbOptionComponent) {
      const selected = this.selectionModel.pop();

      if (selected && !this._compareWith(selected.value, option.value)) {
        selected.deselect();
      }

      this.selectionModel = [option];
      option.select();
      this.hide();
      this.hostRef.nativeElement.focus();

      this.emitSelected(option.value);
    }

    /**
     * Select for multiple options.
     * */
    protected handleMultipleSelect(option: NbOptionComponent) {
      if (option.selected) {
        this.selectionModel = this.selectionModel.filter((s) => !this._compareWith(s.value, option.value));
        option.deselect();
      } else {
        this.selectionModel.push(option);
        option.select();
      }

      this.emitSelected(this.selectionModel.map((opt: NbOptionComponent) => opt.value));
    }


    onClick(target) {
      if (this.shouldShow) {
        if (this.shouldShow &&  !this.isClickedWithinComponent(target)) {
          this.hide();
        }
      }
    }
   revertSelection($event) {
     this.options.map(opt => {
      if (opt.selected) {
        opt.selected = false;
      }
    return opt;
    });
    const selectionModel = this.options.find(option => option.value == $event);
    if (selectionModel) {
      this.selectionModel = [selectionModel];
      selectionModel.select();
    }
  }
}
