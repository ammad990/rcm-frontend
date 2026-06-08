import {ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit} from '@angular/core';
import {getDeepFromObject, NB_AUTH_OPTIONS, NbAuthService} from '@nebular/auth';
import {ActivatedRoute, Router} from '@angular/router';
import {ResetPasswordData} from '../../@core/data/reset-password';
import {APP_CONFIG, AppConfig} from '../../app-config.module';
import {UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators} from '@angular/forms';
@Component({
  standalone: false,
  selector: 'ngx-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,

})
export class ResetPasswordComponent implements OnInit {
  redirectDelay: number = 0;
  showMessages: any = {};
  strategy: string = '';
  redirectUrl: string;
  submitted = false;
  errors: string[] = [];
  messages: string[] = [];
  user: any = {};
  form: UntypedFormGroup;
  constructor(
    protected service: NbAuthService,
    @Inject(NB_AUTH_OPTIONS) protected options = {},
    protected cd: ChangeDetectorRef,
    public router: Router,
    private route: ActivatedRoute,
    private resetPassService: ResetPasswordData,
    @Inject(APP_CONFIG) public config: AppConfig,
    private fb: UntypedFormBuilder,
  ) {
    this.redirectDelay = this.getConfigValue('forms.resetPassword.redirectDelay');
    this.showMessages = this.getConfigValue('forms.resetPassword.showMessages');
    this.strategy = this.getConfigValue('forms.resetPassword.strategy');
    this.redirectUrl = this.getConfigValue('forms.resetPassword.redirect.success');
  }

  resetPass(): void {
    this.user = this.form.value;
    this.errors = this.messages = [];
    this.submitted = true;
    this.user.token = this.route.snapshot.queryParams['token'];
    this.resetPassService.sendResetPassword(this.user).then(result => {
      this.errors = [];
      this.messages.push(result.message);

      if (this.redirectUrl) {
        setTimeout(() => {
          return this.router.navigateByUrl(this.redirectUrl);
        }, this.redirectDelay);
      }
      this.cd.detectChanges();
    }, err => {
      this.submitted = false;
      this.errors.push(...[err.title, ...err.detail]);
      this.messages = [];
      this.cd.detectChanges();
    });
  }

  getConfigValue(key: string): any {
    return getDeepFromObject(this.options, key, null);
  }

  ngOnInit(): void {

    this.form = this.fb.group(
      {
        email: new UntypedFormControl(null, [
          this.getConfigValue('forms.validation.email.required') && Validators.required,
          Validators.email]),
        password: new UntypedFormControl(null, [
          // 1. Password Field is Required
          this.getConfigValue('forms.validation.password.required') && Validators.required,
          // // 2. check whether the entered password has a number
          Validators.pattern(/\d/),
          // 3. check whether the entered password has upper case letter
          Validators.pattern(/[A-Z]/),
          // 4. check whether the entered password has a lower-case letter
          Validators.pattern(/[a-z]/),
          // 5. Has a minimum length of 8 characters
          Validators.minLength(8),
        ]),
        password_confirmation: new UntypedFormControl(null, [Validators.required]),
      }, {
        validators: this.onConfirmPasswordLeave,
      },
    );
  }
  onConfirmPasswordLeave(group: UntypedFormGroup) {
    const pass = group.get('password').value;
    const confirm = group.get('password_confirmation').value;
    return pass === confirm ? null : { notSame: true};
  }
}
