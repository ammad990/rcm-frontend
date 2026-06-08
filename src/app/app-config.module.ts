import { NgModule, InjectionToken } from '@angular/core';
export const APP_CONFIG = new InjectionToken<AppConfig>('app.config');
export class AppConfig {
  passwordPattern: string;
  passwordPatternError: string;
  dateFormat: string;
  phonePattern: string;
}
export const APP_DI_CONFIG: AppConfig = {
  passwordPattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d$@$!%*?&]{8,}$',
  passwordPatternError: 'Password should contain at least 8 characters, one numeric digit, and one uppercase letter',
  dateFormat: 'MM/dd/yyyy',
  phonePattern: '[^\n]{10,}',
  // with Uppercase characters required ^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{8,}$
};
export const DATE_FORMAT = 'MM/dd/yyyy';
@NgModule({
  declarations: [],
  imports: [],
  providers: [
    {
      provide: APP_CONFIG,
      useValue: APP_DI_CONFIG,
    },
  ],
})
export class AppConfigModule {}
