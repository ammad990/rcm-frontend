import { NgModule } from '@angular/core';
import { SelectCustomRuleComponent } from './select-custom-rule/select-custom-rule.component';
import { SelectPositionComponent } from './select-position/select-position.component';
import { SelectUserComponent } from './select-user/select-user.component';
import { NbButtonModule, NbIconModule, NbSelectModule, NbTooltipModule } from '@nebular/theme';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@NgModule({
    imports: [
        CommonModule,
        RouterModule,
        NbSelectModule,
        NbButtonModule,
        NbIconModule,
        NbTooltipModule,
    ],
    declarations: [
        SelectUserComponent,
        SelectPositionComponent,
        SelectCustomRuleComponent,
    ],
    exports: [
        SelectUserComponent,
        SelectPositionComponent,
        SelectCustomRuleComponent,
    ],
})

export class SelectOwnerPopoverModule {

}
