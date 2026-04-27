import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { EmployeeDetails } from '../../model/employee-details';
import { FIND_ALL_EMPLOYEES } from '../../behavior/find-all-employees';
import { DELETE_EMPLOYEE } from '../../behavior/delete-employee';

@Component({
  selector: 'app-employee-list',
  standalone: false,
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.css']
})
export class EmployeeListComponent implements OnInit {

  private readonly findAllEmployees = inject(FIND_ALL_EMPLOYEES);
  private readonly deleteEmployee = inject(DELETE_EMPLOYEE);
  private readonly router = inject(Router);

  readonly employees = signal<EmployeeDetails[]>([]);
  readonly pendingDeleteId = signal<number | null>(null);

  ngOnInit(): void {
    this.reloadData();
  }

  askToDelete(employeeId: number): void {
    this.pendingDeleteId.set(employeeId);
  }

  cancelDelete(): void {
    this.pendingDeleteId.set(null);
  }

  confirmDelete(employeeId: number): void {
    this.deleteEmployee.deleteEmployee(employeeId).subscribe({
      next: () => {
        this.pendingDeleteId.set(null);
        this.reloadData();
      },
      error: err => console.error('Failed to delete employee', err)
    });
  }

  showDetails(employeeId: number): void {
    this.router.navigate(['details', employeeId]);
  }

  editEmployee(employeeId: number): void {
    this.router.navigate(['edit', employeeId]);
  }

  private reloadData(): void {
    this.findAllEmployees.findAllEmployees().subscribe({
      next: employees => this.employees.set(employees),
      error: err => console.error('Failed to load employees', err)
    });
  }
}
