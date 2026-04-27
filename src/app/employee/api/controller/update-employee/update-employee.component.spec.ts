import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';

import { UpdateEmployeeComponent } from './update-employee.component';
import { EmployeeDetails } from '../../model/employee-details';
import { FindEmployeeById, FIND_EMPLOYEE_BY_ID } from '../../behavior/find-employee-by-id';
import { UpdateEmployee, UPDATE_EMPLOYEE } from '../../behavior/update-employee';

describe('UpdateEmployeeComponent', () => {

  let fixture: ComponentFixture<UpdateEmployeeComponent>;
  let component: UpdateEmployeeComponent;
  let mockFindById: jasmine.SpyObj<FindEmployeeById>;
  let mockUpdate: jasmine.SpyObj<UpdateEmployee>;

  const dennis: EmployeeDetails = {
    employeeId: 1, firstName: 'Dennis', lastName: 'Kalaygian', emailAddress: 'dennis@gmail.com'
  };

  beforeEach(async () => {
    mockFindById = jasmine.createSpyObj<FindEmployeeById>('FindEmployeeById', ['findEmployeeById']);
    mockUpdate = jasmine.createSpyObj<UpdateEmployee>('UpdateEmployee', ['updateEmployee']);

    await TestBed.configureTestingModule({
      declarations: [UpdateEmployeeComponent],
      imports: [FormsModule],
      providers: [
        provideRouter([]),
        { provide: FIND_EMPLOYEE_BY_ID, useValue: mockFindById },
        { provide: UPDATE_EMPLOYEE,     useValue: mockUpdate },
        // must come AFTER provideRouter — the router provides its own ActivatedRoute
        // and the last provider for a token wins
        { provide: ActivatedRoute, useValue: { snapshot: { params: { employeeId: '1' } } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UpdateEmployeeComponent);
    component = fixture.componentInstance;
  });

  it('loads the employee on init and pre-fills the form', () => {
    mockFindById.findEmployeeById.and.returnValue(of(dennis));

    fixture.detectChanges();

    expect(component.employeeId).toBe(1);
    expect(mockFindById.findEmployeeById).toHaveBeenCalledWith(1);
    expect(component.request).toEqual({
      firstName: 'Dennis',
      lastName: 'Kalaygian',
      emailAddress: 'dennis@gmail.com'
    });
  });

  it('onSubmit calls UpdateEmployee with the request and stores the updated employee', () => {
    const updated: EmployeeDetails = { ...dennis, firstName: 'Den' };
    mockFindById.findEmployeeById.and.returnValue(of(dennis));
    mockUpdate.updateEmployee.and.returnValue(of(updated));

    fixture.detectChanges();
    component.request = { ...component.request, firstName: 'Den' };
    component.onSubmit();

    expect(mockUpdate.updateEmployee).toHaveBeenCalledWith(1, component.request);
    expect(component.updated()).toEqual(updated);
  });

  it('goToList navigates to the employees route', () => {
    const router = TestBed.inject(Router);
    const navSpy = spyOn(router, 'navigate');
    mockFindById.findEmployeeById.and.returnValue(of(dennis));
    fixture.detectChanges();

    component.goToList();

    expect(navSpy).toHaveBeenCalledWith(['/employees']);
  });
});
