import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';

import { CreateEmployeeComponent } from './create-employee.component';
import { EmployeeDetails } from '../../model/employee-details';
import { CreateEmployee, CREATE_EMPLOYEE } from '../../behavior/create-employee';

describe('CreateEmployeeComponent', () => {

  let fixture: ComponentFixture<CreateEmployeeComponent>;
  let component: CreateEmployeeComponent;
  let mockCreate: jasmine.SpyObj<CreateEmployee>;

  const created: EmployeeDetails = {
    employeeId: 42, firstName: 'Ada', lastName: 'Lovelace', emailAddress: 'ada@example.com'
  };

  beforeEach(async () => {
    mockCreate = jasmine.createSpyObj<CreateEmployee>('CreateEmployee', ['createEmployee']);

    await TestBed.configureTestingModule({
      declarations: [CreateEmployeeComponent],
      imports: [FormsModule],
      providers: [
        { provide: CREATE_EMPLOYEE, useValue: mockCreate },
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateEmployeeComponent);
    component = fixture.componentInstance;
  });

  it('starts with an empty request and no created employee', () => {
    expect(component.request).toEqual({ firstName: '', lastName: '', emailAddress: '' });
    expect(component.created()).toBeNull();
  });

  it('onSubmit calls the CreateEmployee port and stores the created employee', () => {
    mockCreate.createEmployee.and.returnValue(of(created));
    component.request = { firstName: 'Ada', lastName: 'Lovelace', emailAddress: 'ada@example.com' };

    component.onSubmit();

    expect(mockCreate.createEmployee).toHaveBeenCalledWith(component.request);
    expect(component.created()).toEqual(created);
  });

  it('addAnother resets the form and clears the created state', () => {
    mockCreate.createEmployee.and.returnValue(of(created));
    component.request = { firstName: 'Ada', lastName: 'Lovelace', emailAddress: 'ada@example.com' };
    component.onSubmit();

    component.addAnother();

    expect(component.created()).toBeNull();
    expect(component.request).toEqual({ firstName: '', lastName: '', emailAddress: '' });
  });

  it('goToList navigates to the employees route', () => {
    const router = TestBed.inject(Router);
    const navSpy = spyOn(router, 'navigate');

    component.goToList();

    expect(navSpy).toHaveBeenCalledWith(['/employees']);
  });
});
