import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { EmployeeListComponent } from './employee/api/controller/employee-list/employee-list.component';
import { EmployeeDetailsComponent } from './employee/api/controller/employee-details/employee-details.component';
import { CreateEmployeeComponent } from './employee/api/controller/create-employee/create-employee.component';
import { UpdateEmployeeComponent } from './employee/api/controller/update-employee/update-employee.component';
import { employeeProviders } from './employee/employee.providers';

@NgModule({
  declarations: [
    AppComponent,
    EmployeeListComponent,
    EmployeeDetailsComponent,
    CreateEmployeeComponent,
    UpdateEmployeeComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    AppRoutingModule
  ],
  providers: [
    provideHttpClient(),
    ...employeeProviders
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
