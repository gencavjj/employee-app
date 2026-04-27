import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

import { EmployeeDetails } from '../model/employee-details';
import { UpdateEmployeeRequest } from '../model/update-employee-request';

export interface UpdateEmployee {
  updateEmployee(employeeId: number, request: UpdateEmployeeRequest): Observable<EmployeeDetails>;
}

export const UPDATE_EMPLOYEE = new InjectionToken<UpdateEmployee>('UpdateEmployee');
