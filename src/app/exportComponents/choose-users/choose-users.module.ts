import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChooseUsersComponent } from './choose-users.component';
import {
  NbButtonModule,
  NbCardModule, NbCheckboxModule,
  NbFormFieldModule,
  NbIconModule,
  NbInputModule,
  NbPopoverModule,
} from '@nebular/theme';
import {ReactiveFormsModule} from '@angular/forms';



@NgModule({
  declarations: [ChooseUsersComponent],
  imports: [
    CommonModule,
    NbPopoverModule,
    NbButtonModule,
    NbIconModule,
    NbCardModule,
    NbFormFieldModule,
    NbInputModule,
    ReactiveFormsModule,
    NbCheckboxModule,
  ],
  exports: [ChooseUsersComponent],
})
export class ChooseUsersModule { }
