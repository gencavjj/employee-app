// Mirrors the EmployeeDetails DTO returned by employee-api.
// Used as the response shape for findAllEmployees, findEmployeeById,
// createEmployee, and updateEmployee.
export interface EmployeeDetails {
  employeeId?: number;
  firstName: string;
  lastName: string;
  emailAddress: string;
}
