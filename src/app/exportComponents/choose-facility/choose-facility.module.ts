import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {ChooseFacilityComponent} from './choose-facility.component';
import {
    NbButtonModule,
    NbCardModule,
    NbCheckboxModule,
    NbFormFieldModule,
    NbIconModule,
    NbInputModule,
    NbPopoverModule, NbSpinnerModule, NbTooltipModule,
} from '@nebular/theme';
import {ReactiveFormsModule} from '@angular/forms';
import {DragDropModule} from '@angular/cdk/drag-drop';

@NgModule({
  declarations: [ChooseFacilityComponent],
    imports: [
        CommonModule,
        NbIconModule,
        NbCardModule,
        NbFormFieldModule,
        ReactiveFormsModule,
        NbCheckboxModule,
        NbPopoverModule,
        NbInputModule,
        NbButtonModule,
        DragDropModule,
        NbTooltipModule,
        NbSpinnerModule,
    ],
  exports: [ChooseFacilityComponent],
})
export class ChooseFacilityModule { }
