import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AuthRoutingModule } from './auth-routing.module';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {RouterModule} from '@angular/router';
import {
    NbAlertModule,
    NbButtonModule,
    NbCardModule,
    NbCheckboxModule,
    NbIconModule,
    NbInputModule,
} from '@nebular/theme';
import {NbAuthModule} from '@nebular/auth';
import { LoginComponent } from './login/login.component';
import {TipsData} from '../@core/data/tips';
import {TipsService} from '../@core/mock/tips.service';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { RequestPasswordComponent } from './request-password/request-password.component';
import {ThemeModule} from '../@theme/theme.module';


@NgModule({

    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        NbAlertModule,
        NbInputModule,
        NbButtonModule,
        NbCheckboxModule,
        AuthRoutingModule,
        NbAuthModule,
        ReactiveFormsModule,
        ThemeModule,
        NbCardModule,
        NbIconModule,
    ],
  declarations: [LoginComponent, ResetPasswordComponent, RequestPasswordComponent],
  providers: [
    { provide: TipsData, useClass: TipsService },
  ],
})
export class AuthModule { }
