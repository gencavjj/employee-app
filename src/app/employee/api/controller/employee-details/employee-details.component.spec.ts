import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';

import { EmployeeDetailsComponent } from './employee-details.component';
import { EmployeeDetails } from '../../model/employee-details';
import { FindEmployeeById, FIND_EMPLOYEE_BY_ID } from '../../behavior/find-employee-by-id';

describe('EmployeeDetailsComponent', () => {

  let fixture: ComponentFixture<EmployeeDetailsComponent>;
  let component: EmployeeDetailsComponent;
  let mockFindById: jasmine.SpyObj<FindEmployeeById>;

  const dennis: EmployeeDetails = {
    employeeId: 1, firstName: 'Dennis', lastName: 'Kalaygian', emailAddress: 'dennis@gmail.com'
  };

  beforeEach(async () => {
    mockFindById = jasmine.createSpyObj<FindEmployeeById>('FindEmployeeById', ['findEmployeeById']);

    await TestBed.configureTestingModule({
      declarations: [EmployeeDetailsComponent],
      providers: [
        provideRouter([]),
        { provide: FIND_EMPLOYEE_BY_ID, useValue: mockFindById },
        // must come AFTER provideRouter — the router provides its own ActivatedRoute
        // and the last provider for a token wins
        { provide: ActivatedRoute, useValue: { snapshot: { params: { employeeId: '1' } } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeDetailsComponent);
    component = fixture.componentInstance;
  });

  it('loads the employee specified in the route param on init', () => {
    mockFindById.findEmployeeById.and.returnValue(of(dennis));

    fixture.detectChanges();

    expect(mockFindById.findEmployeeById).toHaveBeenCalledWith(1);
    expect(component.employee()).toEqual(dennis);
  });

  it('backToList navigates to the employees route', () => {
    const router = TestBed.inject(Router);
    const navSpy = spyOn(router, 'navigate');
    mockFindById.findEmployeeById.and.returnValue(of(dennis));
    fixture.detectChanges();

    component.backToList();

    expect(navSpy).toHaveBeenCalledWith(['employees']);
  });
});
