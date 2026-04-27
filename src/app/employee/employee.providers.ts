import { Provider } from '@angular/core';

import { FIND_ALL_EMPLOYEES } from './api/behavior/find-all-employees';
import { FIND_EMPLOYEE_BY_ID } from './api/behavior/find-employee-by-id';
import { CREATE_EMPLOYEE } from './api/behavior/create-employee';
import { UPDATE_EMPLOYEE } from './api/behavior/update-employee';
import { DELETE_EMPLOYEE } from './api/behavior/delete-employee';
import { EmployeeService } from './internal/employee.service';

/**
 * Wires every employee port to the EmployeeService implementation.
 *
 * `useExisting` makes Angular DI return the *same* EmployeeService instance for every
 * port — equivalent to the backend's `EmployeeService implements N interfaces`,
 * Spring wiring the same singleton into every interface slot.
 *
 * To swap in a different implementation (mock, in-memory, gRPC, etc.) for tests or
 * a different deployment target, change `useExisting` here and nothing else.
 */
export const employeeProviders: Provider[] = [
  EmployeeService,
  { provide: FIND_ALL_EMPLOYEES,    useExisting: EmployeeService },
  { provide: FIND_EMPLOYEE_BY_ID,   useExisting: EmployeeService },
  { provide: CREATE_EMPLOYEE,       useExisting: EmployeeService },
  { provide: UPDATE_EMPLOYEE,       useExisting: EmployeeService },
  { provide: DELETE_EMPLOYEE,       useExisting: EmployeeService }
];
