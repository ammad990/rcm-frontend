import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  NbActionsModule,
  NbLayoutModule,
  NbMenuModule,
  NbSearchModule,
  NbSidebarModule,
  NbUserModule,
  NbContextMenuModule,
  NbButtonModule,
  NbSelectModule,
  NbIconModule,
  NbThemeModule,
  NbDialogModule,
  NbCardModule,
  NbInputModule,
  NbPopoverModule,
  NbTooltipModule,
  NbListModule,
  NbBadgeModule,
  NbSpinnerModule,
  NbCheckboxModule,
  NbFormFieldModule,
  NbRadioModule,
} from '@nebular/theme';
import { NbEvaIconsModule } from '@nebular/eva-icons';
import { NbSecurityModule } from '@nebular/security';

import { FooterComponent, HeaderComponent, SearchInputComponent, TinyMCEComponent } from './components';
import { TourPopupComponent } from './components/tour-popup/tour-popup.component';
import {
  CapitalizePipe,
  PluralPipe,
  RoundPipe,
  TimingPipe,
  NumberWithCommasPipe,
  SafePipe,
  SummaryPipe,
  HighlightPipe,
} from './pipes';
import { OneColumnLayoutComponent, ThreeColumnsLayoutComponent, TwoColumnsLayoutComponent } from './layouts';
import { DEFAULT_THEME } from './styles/theme.default';
import { COSMIC_THEME } from './styles/theme.cosmic';
import { CORPORATE_THEME } from './styles/theme.corporate';
import { DARK_THEME } from './styles/theme.dark';
import { SplithtmlPipe } from './pipes/splithtml.pipe';
import { SupportComponent } from './components/support/support.component';
import { ReactiveFormsModule } from '@angular/forms';
import { TipsComponent } from './components/tips/tips.component';
import { TopBarIEComponent } from './components/top-bar-ie/top-bar-ie.component';
import { DateAgoPipe } from './pipes/date-ago.pipe';
import { ShortNumberPipe } from './pipes/short-number.pipe';
import { ColorizeDirective } from './directives/colorize.directive';
import { ToLocalTimezonePipe } from './pipes/toLocalTimezone.pipe';
import { SafeHtmlPipe } from './pipes/safe-html';
import { TooltipDirective } from './directives/tooltip.directive';
import { NotificationComponent } from '../exportComponents/notification/notification.component';
import { OverlayModule } from '@angular/cdk/overlay';
import { TooltipComponent } from './components/tooltip/tooltip.component';
import { SelectComponent } from './components/select/select.component';
import { NotificationDetailsService } from '../exportComponents/notification-details/notification-details.service';

const NB_MODULES = [
  NbLayoutModule,
  NbMenuModule,
  NbUserModule,
  NbActionsModule,
  NbSearchModule,
  NbSidebarModule,
  NbContextMenuModule,
  NbSecurityModule,
  NbButtonModule,
  NbSelectModule,
  NbIconModule,
  NbEvaIconsModule,
  NbDialogModule,
  NbSpinnerModule,
];
const COMPONENTS = [
  HeaderComponent,
  FooterComponent,
  SearchInputComponent,
  TinyMCEComponent,
  OneColumnLayoutComponent,
  ThreeColumnsLayoutComponent,
  TwoColumnsLayoutComponent,
  SupportComponent,
  TipsComponent,
  TopBarIEComponent,
  TourPopupComponent,
];
const PIPES = [
  CapitalizePipe,
  PluralPipe,
  RoundPipe,
  TimingPipe,
  NumberWithCommasPipe,
  SplithtmlPipe,
  SafePipe,
  DateAgoPipe,
  ShortNumberPipe,
  ToLocalTimezonePipe,
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ...NB_MODULES,
    NbCardModule,
    ReactiveFormsModule,
    NbInputModule,
    NbPopoverModule,
    NbTooltipModule,
    NbListModule,
    NbBadgeModule,
    OverlayModule,
    NbCheckboxModule,
    NbFormFieldModule,
    NbRadioModule,
  ],
  exports: [
    CommonModule,
    RouterModule,
    ...PIPES,
    ...COMPONENTS,
    SummaryPipe,
    HighlightPipe,
    SafeHtmlPipe,
    ColorizeDirective,
    TooltipDirective,
    SelectComponent,
  ],
  declarations: [
    ...COMPONENTS,
    ...PIPES,
    SummaryPipe,
    HighlightPipe,
    SafeHtmlPipe,
    ColorizeDirective,
    TooltipDirective,
    NotificationComponent,
    TooltipComponent,
    SelectComponent,
  ],
  providers: [NotificationDetailsService],
})
export class ThemeModule {
  static forRoot(): ModuleWithProviders<ThemeModule> {
    return {
      ngModule: ThemeModule,
      providers: [
        ...NbThemeModule.forRoot(
          {
            name: 'corporate',
          },
          [DEFAULT_THEME, COSMIC_THEME, CORPORATE_THEME, DARK_THEME],
        ).providers,
      ],
    };
  }
}
