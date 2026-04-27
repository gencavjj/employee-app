import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { EmployeeDetails } from '../api/model/employee-details';
import { CreateEmployeeRequest } from '../api/model/create-employee-request';
import { UpdateEmployeeRequest } from '../api/model/update-employee-request';

import { FindAllEmployees } from '../api/behavior/find-all-employees';
import { FindEmployeeById } from '../api/behavior/find-employee-by-id';
import { CreateEmployee } from '../api/behavior/create-employee';
import { UpdateEmployee } from '../api/behavior/update-employee';
import { DeleteEmployee } from '../api/behavior/delete-employee';

/**
 * The single concrete implementation of every employee port.
 *
 * Mirrors the backend's EmployeeService, which implements every behavior interface.
 * Components don't import this class — they inject the port tokens
 * (FIND_ALL_EMPLOYEES, etc.) and Angular's DI wires this service in.
 *
 * Swapping for a mock or in-memory impl in tests is a one-line change in
 * employee.providers.ts.
 */
@Injectable({ providedIn: 'root' })
export class EmployeeService implements
    FindAllEmployees,
    FindEmployeeById,
    CreateEmployee,
    UpdateEmployee,
    DeleteEmployee {

  private readonly baseUrl = `${environment.apiBaseUrl}/api/employees`;

  constructor(private http: HttpClient) {}

  findAllEmployees(): Observable<EmployeeDetails[]> {
    return this.http.get<EmployeeDetails[]>(this.baseUrl);
  }

  findEmployeeById(employeeId: number): Observable<EmployeeDetails> {
    return this.http.get<EmployeeDetails>(`${this.baseUrl}/${employeeId}`);
  }

  createEmployee(request: CreateEmployeeRequest): Observable<EmployeeDetails> {
    return this.http.post<EmployeeDetails>(this.baseUrl, request);
  }

  updateEmployee(employeeId: number, request: UpdateEmployeeRequest): Observable<EmployeeDetails> {
    return this.http.put<EmployeeDetails>(`${this.baseUrl}/${employeeId}`, request);
  }

  deleteEmployee(employeeId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${employeeId}`);
  }
}
