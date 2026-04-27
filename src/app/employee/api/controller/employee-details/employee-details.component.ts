import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { EmployeeDetails } from '../../model/employee-details';
import { FIND_EMPLOYEE_BY_ID } from '../../behavior/find-employee-by-id';

@Component({
  selector: 'app-employee-details',
  standalone: false,
  templateUrl: './employee-details.component.html',
  styleUrls: ['./employee-details.component.css']
})
export class EmployeeDetailsComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly findEmployeeById = inject(FIND_EMPLOYEE_BY_ID);

  employeeId!: number;
  readonly employee = signal<EmployeeDetails | null>(null);

  ngOnInit(): void {
    this.employeeId = Number(this.route.snapshot.params['employeeId']);

    this.findEmployeeById.findEmployeeById(this.employeeId)
      .subscribe({
        next: employee => this.employee.set(employee),
        error: err => console.error('Failed to load employee', err)
      });
  }

  backToList(): void {
    this.router.navigate(['employees']);
  }
}
