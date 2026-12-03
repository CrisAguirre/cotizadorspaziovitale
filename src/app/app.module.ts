import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { PriceListComponent } from './pages/price-list/price-list.component';
import { SettingsComponent } from './pages/settings/settings.component';
import { QuotationListComponent } from './pages/quotations/quotation-list/quotation-list.component';
import { QuotationWizardComponent } from './pages/quotations/quotation-wizard/quotation-wizard.component';
import { QuotationViewComponent } from './pages/quotations/quotation-view/quotation-view.component';
import { authGuard } from './guards/auth.guard';
import { AuthInterceptor } from './interceptors/auth.interceptor';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { HeaderComponent } from './components/header/header.component';
import { MaterialPickerComponent } from './components/material-picker/material-picker.component';
import { MultiSelectComponent } from './components/multi-select/multi-select.component';
import { ToastComponent } from './components/toast/toast.component';
import { ActivityComponent } from './pages/activity/activity.component';
import { ProyectosComponent } from './pages/proyectos/proyectos.component';
import { ControlComponent } from './pages/control/control.component';
import { CurrencyInputDirective } from './directives/currency-input.directive';
import { FactoryQuestionnaireComponent } from './pages/factory-questionnaire/factory-questionnaire.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'price-list', component: PriceListComponent },
      { path: 'settings', component: SettingsComponent },
      { path: 'settings/factory-questionnaire', component: FactoryQuestionnaireComponent },
      { path: 'quotations', component: QuotationListComponent },
      { path: 'quotations/new', component: QuotationWizardComponent },
      { path: 'quotations/view/:id', component: QuotationViewComponent },
      { path: 'quotations/:id', component: QuotationWizardComponent },
      { path: 'proyectos', component: ProyectosComponent },
      { path: 'control', component: ControlComponent },
      { path: 'activity', component: ActivityComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardComponent,
    PriceListComponent,
    SettingsComponent,
    QuotationListComponent,
    QuotationWizardComponent,
    QuotationViewComponent,
    MainLayoutComponent,
    SidebarComponent,
    HeaderComponent,
    MaterialPickerComponent,
    MultiSelectComponent,
    ToastComponent,
    ActivityComponent,
    ProyectosComponent,
    ControlComponent,
    CurrencyInputDirective,
    FactoryQuestionnaireComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forRoot(routes)
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
