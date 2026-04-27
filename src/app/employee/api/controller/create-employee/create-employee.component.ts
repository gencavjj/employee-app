import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { CreateEmployeeRequest, emptyCreateEmployeeRequest } from '../../model/create-employee-request';
import { EmployeeDetails } from '../../model/employee-details';
import { CREATE_EMPLOYEE } from '../../behavior/create-employee';

@Component({
  selector: 'app-create-employee',
  standalone: false,
  templateUrl: './create-employee.component.html',
  styleUrls: ['./create-employee.component.css']
})
export class CreateEmployeeComponent {

  private readonly createEmployee = inject(CREATE_EMPLOYEE);
  private readonly router = inject(Router);

  request: CreateEmployeeRequest = emptyCreateEmployeeRequest();
  readonly created = signal<EmployeeDetails | null>(null);

  onSubmit(): void {
    this.createEmployee.createEmployee(this.request).subscribe({
      next: created => this.created.set(created),
      error: err => console.error('Failed to create employee', err)
    });
  }

  addAnother(): void {
    this.created.set(null);
    this.request = emptyCreateEmployeeRequest();
  }

  goToList(): void {
    this.router.navigate(['/employees']);
  }
}
