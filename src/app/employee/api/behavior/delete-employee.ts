import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface DeleteEmployee {
  deleteEmployee(employeeId: number): Observable<void>;
}

export const DELETE_EMPLOYEE = new InjectionToken<DeleteEmployee>('DeleteEmployee');
