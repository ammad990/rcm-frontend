import { Component, Inject } from '@angular/core';
import { NbButtonModule, NbCardModule, NbDialogRef } from '@nebular/theme';

@Component({
  selector: 'ngx-confirm-dialog',
  standalone: true,
  imports: [NbButtonModule, NbCardModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
})
export class ConfirmDialogComponent {
  constructor(private dialogRef: NbDialogRef<ConfirmDialogComponent>) {}

  discardChange() {
    this.dialogRef.close('discard');
  }

  goBack() {
    this.dialogRef.close('back');
  }
}
