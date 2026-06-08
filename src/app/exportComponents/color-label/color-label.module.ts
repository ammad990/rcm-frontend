import { NgModule } from '@angular/core';
import { ColorLabelComponent } from './color-label.component';
import { ColorEditorComponent } from './color-editor/color-editor.component';
import { SearchColorComponent } from './color-search/search.component';
import {
  NbButtonModule,
  NbCardModule,
  NbCdkMappingModule,
  NbFormFieldModule,
  NbIconModule,
  NbInputModule,
  NbPopoverModule,
  NbSpinnerModule,
  NbTooltipModule,
} from '@nebular/theme';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ThemeModule } from '../../@theme/theme.module';
import { DragDropModule } from '@angular/cdk/drag-drop';

@NgModule({
  imports: [
    NbFormFieldModule,
    NbIconModule,
    ReactiveFormsModule,
    NbInputModule,
    CommonModule,
    NbButtonModule,
    NbTooltipModule,
    NbPopoverModule,
    FormsModule,
    NbCardModule,
    NbCdkMappingModule,
    ThemeModule,
    NbSpinnerModule,
    DragDropModule,
  ],
  declarations: [ColorLabelComponent, ColorEditorComponent, SearchColorComponent],
  exports: [ColorLabelComponent, ColorEditorComponent, SearchColorComponent],
})
export class ColorLabelModule {}
