import {
  Component,
  EventEmitter,
  Inject,
  Input,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { CommonFunctions } from '../../@core/data/common';
@Component({
  standalone: false,
  selector: 'ngx-paid-balance-toast',
  templateUrl: './paid-balance-toast.component.html',
  styleUrls: ['./paid-balance-toast.component.scss'],
})
export class PaidBalanceToast implements OnInit {
  @Input() type: string;
  @Input() balance: any;
  residentId: number = 0;
  showToast: boolean = false;
  constructor(
    public commonFunctions: CommonFunctions
  ) {}

  ngOnInit(): void {
    if(this.type == 'bucket') {
      this.residentId = this.balance?.balanceResident?.id;
      this.showToast = this.balance?.balance_deleted_at ? true : false;
    } else if(this.type == 'balance') {
      this.residentId = this.balance?.resident?.id;
      this.showToast = this.balance?.balance_deleted_at ? true : false;
    }
  }
  redirectResident() {
    this.commonFunctions.redirectToResident(this.residentId)
  }

}
