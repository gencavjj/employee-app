import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';

import { EmployeeListComponent } from './employee-list.component';
import { EmployeeDetails } from '../../model/employee-details';
import { FindAllEmployees, FIND_ALL_EMPLOYEES } from '../../behavior/find-all-employees';
import { DeleteEmployee, DELETE_EMPLOYEE } from '../../behavior/delete-employee';

describe('EmployeeListComponent', () => {

  let fixture: ComponentFixture<EmployeeListComponent>;
  let component: EmployeeListComponent;
  let mockFindAll: jasmine.SpyObj<FindAllEmployees>;
  let mockDelete: jasmine.SpyObj<DeleteEmployee>;

  const dennis: EmployeeDetails = { employeeId: 1, firstName: 'Dennis',  lastName: 'Kalaygian', emailAddress: 'dennis@gmail.com' };
  const jeremy: EmployeeDetails = { employeeId: 2, firstName: 'Jeremy',  lastName: 'Gencavage', emailAddress: 'jeremy@gmail.com' };

  beforeEach(async () => {
    mockFindAll = jasmine.createSpyObj<FindAllEmployees>('FindAllEmployees', ['findAllEmployees']);
    mockDelete = jasmine.createSpyObj<DeleteEmployee>('DeleteEmployee', ['deleteEmployee']);

    await TestBed.configureTestingModule({
      declarations: [EmployeeListComponent],
      providers: [
        { provide: FIND_ALL_EMPLOYEES, useValue: mockFindAll },
        { provide: DELETE_EMPLOYEE,    useValue: mockDelete },
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeListComponent);
    component = fixture.componentInstance;
  });

  it('loads employees on init via the FindAllEmployees port', () => {
    mockFindAll.findAllEmployees.and.returnValue(of([dennis, jeremy]));

    fixture.detectChanges();    // triggers ngOnInit

    expect(mockFindAll.findAllEmployees).toHaveBeenCalled();
    expect(component.employees()).toEqual([dennis, jeremy]);
  });

  it('askToDelete sets the pendingDeleteId without calling the API', () => {
    mockFindAll.findAllEmployees.and.returnValue(of([dennis]));
    fixture.detectChanges();

    component.askToDelete(1);

    expect(component.pendingDeleteId()).toBe(1);
    expect(mockDelete.deleteEmployee).not.toHaveBeenCalled();
  });

  it('cancelDelete clears the pendingDeleteId', () => {
    mockFindAll.findAllEmployees.and.returnValue(of([dennis]));
    fixture.detectChanges();
    component.askToDelete(1);

    component.cancelDelete();

    expect(component.pendingDeleteId()).toBeNull();
  });

  it('confirmDelete calls the DeleteEmployee port and reloads the list', () => {
    mockFindAll.findAllEmployees.and.returnValues(of([dennis, jeremy]), of([jeremy]));
    mockDelete.deleteEmployee.and.returnValue(of(undefined as void));

    fixture.detectChanges();
    expect(component.employees().length).toBe(2);

    component.askToDelete(1);
    component.confirmDelete(1);

    expect(mockDelete.deleteEmployee).toHaveBeenCalledWith(1);
    expect(component.pendingDeleteId()).toBeNull();
    expect(component.employees()).toEqual([jeremy]);
  });

  it('showDetails navigates to the details route', () => {
    const router = TestBed.inject(Router);
    const navSpy = spyOn(router, 'navigate');
    mockFindAll.findAllEmployees.and.returnValue(of([dennis]));
    fixture.detectChanges();

    component.showDetails(1);

    expect(navSpy).toHaveBeenCalledWith(['details', 1]);
  });

  it('editEmployee navigates to the edit route', () => {
    const router = TestBed.inject(Router);
    const navSpy = spyOn(router, 'navigate');
    mockFindAll.findAllEmployees.and.returnValue(of([dennis]));
    fixture.detectChanges();

    component.editEmployee(1);

    expect(navSpy).toHaveBeenCalledWith(['edit', 1]);
  });
});
