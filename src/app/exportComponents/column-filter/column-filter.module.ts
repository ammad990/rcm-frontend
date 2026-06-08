import { NgModule } from '@angular/core';
import { ColumnFilterComponent } from './column-filter.component';
import { SortingComponent } from './sorting/sorting.component';
import { ColumnFilterSearchComponent } from './search/search.component';
import { FilterComponent } from './filter/filter.component';
import { ColorFilterComponent } from './color-filter/color-filter.component';
import { ChoiceFilterComponent } from './choice-filter/choice-filter.component';
import { FilterChoicePipe } from './pipes/filter-choice.pipe';
import { AmountFilterComponent } from './amount-filter/amount-filter.component';
import { DateFilterComponent } from './date-filter/date-filter.component';
import { WorkflowFilterComponent } from './workflow-filter/workflow-filter.component';
import {
  NbAccordionModule,
  NbButtonModule,
  NbCardModule,
  NbCdkMappingModule,
  NbCheckboxModule,
  NbFormFieldModule,
  NbIconModule,
  NbInputModule,
  NbListModule,
  NbPopoverModule,
  NbSelectModule,
  NbTooltipModule,
} from '@nebular/theme';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ColorLabelModule } from '../color-label/color-label.module';
import { ChoiceDateFilterComponent } from './choice-date-filter/choice-date-filter.component';

@NgModule({
  imports: [
    NbIconModule,
    NbCdkMappingModule,
    NbCardModule,
    NbButtonModule,
    NbInputModule,
    ReactiveFormsModule,
    CommonModule,
    NbPopoverModule,
    NbAccordionModule,
    NbSelectModule,
    NbFormFieldModule,
    FormsModule,
    DragDropModule,
    NbCheckboxModule,
    NbListModule,
    ColorLabelModule,
    NbTooltipModule,
  ],
  declarations: [
    ColumnFilterComponent,
    SortingComponent,
    ColumnFilterSearchComponent,
    FilterComponent,
    ColorFilterComponent,
    ChoiceFilterComponent,
    FilterChoicePipe,
    AmountFilterComponent,
    DateFilterComponent,
    ChoiceDateFilterComponent,
    WorkflowFilterComponent,
  ],
  exports: [ColumnFilterComponent, FilterChoicePipe, ChoiceFilterComponent, DateFilterComponent],
})
export class ColumnFilterModule {}
