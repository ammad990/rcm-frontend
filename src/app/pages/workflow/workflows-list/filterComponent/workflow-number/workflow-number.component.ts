import {Component, OnChanges, OnDestroy, OnInit, SimpleChanges} from '@angular/core';
import {DefaultFilter} from 'angular2-smart-table';
import {FilterItem, TableFilterService} from '../../../../inbox/list/table-filter.service';
import {NbIconLibraries} from '@nebular/theme';
import {WorkflowFiltersService} from '../../workflow-filters.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-workflow-number',
  templateUrl: './workflow-number.component.html',
  styleUrls: ['./workflow-number.component.scss'],
})
export class WorkflowNumberComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  step: number = 1;
  iconName: 'sort-amount-down' | 'sort-amount-up-alt' = 'sort-amount-down';
  iconStatus: 'basic' | 'primary' = 'basic';
  filtersData: Array<FilterItem>;
  constructor(private filterService: WorkflowFiltersService,
              private inboxFilters: TableFilterService,
              iconsLibrary: NbIconLibraries) {
    super();
    iconsLibrary.registerFontPack('fa', { packClass: 'fa', iconClassPrefix: 'fa' });
  }

  ngOnInit() {
    this.subscriptions$.add(
      this.filterService.onFilterChange.subscribe(filters => {
        this.filtersData = filters;
        const currentFilter = this.filtersData.find(i => i.filter === this.column.id);
        if (currentFilter) {
          switch (true) {
            case currentFilter.value === '' || currentFilter.value === null:
              this.iconName = 'sort-amount-down';
              this.iconStatus = 'basic';
              break;
            case currentFilter.value === 'asc':
              this.iconName = 'sort-amount-down';
              this.iconStatus = 'primary';
              break;
            case currentFilter.value === 'desc':
              this.iconName = 'sort-amount-up-alt';
              this.iconStatus = 'primary';
              break;
          }
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.query) {
      this.query = changes.query.currentValue;
    }
  }

  onFilterClick() {
    const returnData = {
      filter: this.column.id,
      value: '',
    };
    this.step = this.step === 3 ? 1 : this.step + 1;
    returnData.value =  this.step === 1 ? '' : this.step === 2 ? 'asc' : 'desc';

    if (!this.filtersData.some(i => i.filter === this.column.id)) {
      this.filtersData.push(returnData);
    } else {
      this.filtersData.find(i => i.filter === this.column.id).value = returnData.value;
    }
    this.filterService.onFilterChange.next(this.inboxFilters.setNumberFilter(this.column.id, this.filtersData));
  }
}

