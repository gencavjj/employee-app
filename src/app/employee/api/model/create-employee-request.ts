// Mirrors the CreateEmployeeRequest DTO accepted by employee-api on POST /api/employees.
export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  emailAddress: string;
}

export const emptyCreateEmployeeRequest = (): CreateEmployeeRequest => ({
  firstName: '',
  lastName: '',
  emailAddress: ''
});
