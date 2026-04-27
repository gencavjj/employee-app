import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

import { EmployeeDetails } from '../model/employee-details';

/**
 * Port: read every employee from the source of truth.
 * The adapter (HTTP, in-memory mock for tests, etc.) implements this interface.
 * Components depend on this token, not on the implementation class.
 */
export interface FindAllEmployees {
  findAllEmployees(): Observable<EmployeeDetails[]>;
}

export const FIND_ALL_EMPLOYEES = new InjectionToken<FindAllEmployees>('FindAllEmployees');
