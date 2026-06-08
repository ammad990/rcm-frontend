import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilterMenuComponent } from './filter-menu/filter-menu.component';

import {
  NbButtonGroupModule,
  NbButtonModule,
  NbCardModule,
  NbFormFieldModule,
  NbIconModule,
  NbInputModule,
  NbListModule,
  NbPopoverModule,
  NbRadioModule,
  NbSelectModule,
  NbSpinnerModule,
  NbTooltipModule,
  NbCheckboxModule,
  NbDatepickerModule,
} from '@nebular/theme';
import { NbDateFnsDateModule } from '@nebular/date-fns';
import { OverlayModule } from '@angular/cdk/overlay';
import { SaveFilterComponent } from './save-filter/save-filter.component';
import { SavedFiltersComponent } from './saved-filters/saved-filters.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomFilterComponent } from './custom-filter/custom-filter.component';
import { FilterItemComponent } from './custom-filter/filter-item/filter-item.component';
import { ColumnFilterModule } from '../column-filter/column-filter.module';
import { ChoiceSelectComponent } from './custom-filter/filter-item/choice-select/choice-select.component';
import { AmountSelectComponent } from './custom-filter/filter-item/amount-select/amount-select.component';
import { SearchContainsComponent } from './custom-filter/filter-item/search-contains/search-contains.component';
import { ColorLabelModule } from '../color-label/color-label.module';
import { ThemeModule } from '../../@theme/theme.module';
import { WorkflowFilterComponent } from './custom-filter/filter-item/amount-select/workflow-filter/workflow-filter.component';
import { InboxFiltersComponent } from './inbox-filters/inbox-filters.component';
import { WorkflowCustomFilterComponent } from './workflow-custom-filters/workflow-custom-filters.component';
import { InboxCustomFiltersComponent } from './inbox-custom-filters/inbox-custom-filters.component';
import { CustomDateFilterComponent } from './custom-filter/filter-item/custom-date-filter/custom-date-filter.component';

@NgModule({
  declarations: [
    FilterMenuComponent,
    SaveFilterComponent,
    SavedFiltersComponent,
    CustomFilterComponent,
    FilterItemComponent,
    ChoiceSelectComponent,
    AmountSelectComponent,
    SearchContainsComponent,
    WorkflowFilterComponent,
    InboxFiltersComponent,
    WorkflowCustomFilterComponent,
    InboxCustomFiltersComponent,
    CustomDateFilterComponent,
  ],
  imports: [
    CommonModule,
    NbPopoverModule,
    NbButtonModule,
    NbIconModule,
    OverlayModule,
    NbCardModule,
    NbInputModule,
    NbRadioModule,
    FormsModule,
    NbTooltipModule,
    NbSpinnerModule,
    NbButtonGroupModule,
    NbSelectModule,
    ColumnFilterModule,
    ReactiveFormsModule,
    ColorLabelModule,
    ThemeModule,
    NbListModule,
    NbFormFieldModule,
    NbCheckboxModule,
    NbDatepickerModule.forRoot(),
    NbDateFnsDateModule.forRoot({}),
  ],
  exports: [FilterMenuComponent],
})
export class FilterMenuModule {}
