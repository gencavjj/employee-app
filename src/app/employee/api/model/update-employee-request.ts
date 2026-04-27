// Mirrors the UpdateEmployeeRequest DTO accepted by employee-api on PUT /api/employees/{id}.
export interface UpdateEmployeeRequest {
  firstName: string;
  lastName: string;
  emailAddress: string;
}

export const emptyUpdateEmployeeRequest = (): UpdateEmployeeRequest => ({
  firstName: '',
  lastName: '',
  emailAddress: ''
});
