import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { EmployeeListComponent } from './employee/api/controller/employee-list/employee-list.component';
import { EmployeeDetailsComponent } from './employee/api/controller/employee-details/employee-details.component';
import { CreateEmployeeComponent } from './employee/api/controller/create-employee/create-employee.component';
import { UpdateEmployeeComponent } from './employee/api/controller/update-employee/update-employee.component';

const routes: Routes = [
  { path: '', redirectTo: 'employees', pathMatch: 'full' },
  { path: 'employees', component: EmployeeListComponent },
  { path: 'add', component: CreateEmployeeComponent },
  { path: 'details/:employeeId', component: EmployeeDetailsComponent },
  { path: 'edit/:employeeId', component: UpdateEmployeeComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
