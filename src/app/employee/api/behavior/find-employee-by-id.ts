import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

import { EmployeeDetails } from '../model/employee-details';

export interface FindEmployeeById {
  findEmployeeById(employeeId: number): Observable<EmployeeDetails>;
}

export const FIND_EMPLOYEE_BY_ID = new InjectionToken<FindEmployeeById>('FindEmployeeById');
