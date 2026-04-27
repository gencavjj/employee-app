import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { environment } from '../../../environments/environment';
import { EmployeeService } from './employee.service';
import { EmployeeDetails } from '../api/model/employee-details';
import { CreateEmployeeRequest } from '../api/model/create-employee-request';
import { UpdateEmployeeRequest } from '../api/model/update-employee-request';

describe('EmployeeService', () => {

  const baseUrl = `${environment.apiBaseUrl}/api/employees`;

  let service: EmployeeService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        EmployeeService
      ]
    });
    service = TestBed.inject(EmployeeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();      // fails if any unexpected requests fired
  });

  it('findAllEmployees -> GET /api/employees', () => {
    const fakeEmployees: EmployeeDetails[] = [
      { employeeId: 1, firstName: 'Dennis', lastName: 'Kalaygian', emailAddress: 'dennis@gmail.com' }
    ];

    service.findAllEmployees().subscribe(employees => {
      expect(employees).toEqual(fakeEmployees);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(fakeEmployees);
  });

  it('findEmployeeById -> GET /api/employees/{id}', () => {
    const fakeEmployee: EmployeeDetails = {
      employeeId: 1, firstName: 'Dennis', lastName: 'Kalaygian', emailAddress: 'dennis@gmail.com'
    };

    service.findEmployeeById(1).subscribe(employee => {
      expect(employee).toEqual(fakeEmployee);
    });

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(fakeEmployee);
  });

  it('createEmployee -> POST /api/employees with the request body', () => {
    const request: CreateEmployeeRequest = {
      firstName: 'Ada', lastName: 'Lovelace', emailAddress: 'ada@example.com'
    };
    const fakeCreated: EmployeeDetails = { employeeId: 42, ...request };

    service.createEmployee(request).subscribe(created => {
      expect(created).toEqual(fakeCreated);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(fakeCreated);
  });

  it('updateEmployee -> PUT /api/employees/{id} with the request body', () => {
    const request: UpdateEmployeeRequest = {
      firstName: 'Jeremiah', lastName: 'Gencavage', emailAddress: 'jeremy@example.com'
    };
    const fakeUpdated: EmployeeDetails = { employeeId: 2, ...request };

    service.updateEmployee(2, request).subscribe(updated => {
      expect(updated).toEqual(fakeUpdated);
    });

    const req = httpMock.expectOne(`${baseUrl}/2`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(request);
    req.flush(fakeUpdated);
  });

  it('deleteEmployee -> DELETE /api/employees/{id} with empty body', () => {
    service.deleteEmployee(3).subscribe(result => {
      expect(result).toBeNull();   // 204 No Content -> null
    });

    const req = httpMock.expectOne(`${baseUrl}/3`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
