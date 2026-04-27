import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { UpdateEmployeeRequest, emptyUpdateEmployeeRequest } from '../../model/update-employee-request';
import { EmployeeDetails } from '../../model/employee-details';
import { FIND_EMPLOYEE_BY_ID } from '../../behavior/find-employee-by-id';
import { UPDATE_EMPLOYEE } from '../../behavior/update-employee';

@Component({
  selector: 'app-update-employee',
  standalone: false,
  templateUrl: './update-employee.component.html',
  styleUrls: ['./update-employee.component.css']
})
export class UpdateEmployeeComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly findEmployeeById = inject(FIND_EMPLOYEE_BY_ID);
  private readonly updateEmployee = inject(UPDATE_EMPLOYEE);

  employeeId!: number;
  request: UpdateEmployeeRequest = emptyUpdateEmployeeRequest();
  readonly updated = signal<EmployeeDetails | null>(null);

  ngOnInit(): void {
    this.employeeId = Number(this.route.snapshot.params['employeeId']);

    this.findEmployeeById.findEmployeeById(this.employeeId)
      .subscribe({
        next: employee => {
          this.request = {
            firstName: employee.firstName,
            lastName: employee.lastName,
            emailAddress: employee.emailAddress
          };
        },
        error: err => console.error('Failed to load employee', err)
      });
  }

  onSubmit(): void {
    this.updateEmployee.updateEmployee(this.employeeId, this.request)
      .subscribe({
        next: updated => this.updated.set(updated),
        error: err => console.error('Failed to update employee', err)
      });
  }

  goToList(): void {
    this.router.navigate(['/employees']);
  }
}
