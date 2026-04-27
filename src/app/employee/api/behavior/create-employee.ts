import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

import { EmployeeDetails } from '../model/employee-details';
import { CreateEmployeeRequest } from '../model/create-employee-request';

export interface CreateEmployee {
  createEmployee(request: CreateEmployeeRequest): Observable<EmployeeDetails>;
}

export const CREATE_EMPLOYEE = new InjectionToken<CreateEmployee>('CreateEmployee');
