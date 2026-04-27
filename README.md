# employee-app

An Angular 21 single-page app I built to learn modern Angular development from first principles, with a focus on the **ports and adapters** (hexagonal) pattern and a clean public/private boundary at the module level. It consumes `employee-api`.

This repo is the UI half of a learning project. The architecture mirrors the API's pattern so the same architectural story holds end to end.

## Why this project exists

I wanted a clean Angular boilerplate I could come back to whenever I start a new SPA, and a code-anchored study companion I could use to deepen my understanding of every layer between a click and an HTTP request.

The architecture is loosely modeled on the same production codebase that inspired the API, where each feature module exposes a public contract (`api/`) of port interfaces, request/response DTOs, and HTTP-equivalent entry points (controllers in the backend, components in Angular), with the actual implementation hidden behind those interfaces in `internal/`. Components depend on `InjectionToken`s for the ports, not on the service class, so Angular DI enforces the boundary at wiring time.

For a guided walk-through of how the project works under the hood, see [STUDY_GUIDE.md](./STUDY_GUIDE.md).

## Stack

- Angular 21 (NgModule architecture, `provideHttpClient()` for HTTP, signals for reactive state)
- TypeScript 5.9
- RxJS 7
- Bootstrap 4 via CDN
- Karma + Jasmine for tests

## Run it

```bash
npm install
npm start
```

App at `http://localhost:4200/`. The dev server hot-reloads on save. The app reads its API URL from `src/environments/environment.ts` (`apiBaseUrl`), defaulting to `http://localhost:8080`.

The companion `employee-api` must be running on that host.

## Endpoints consumed

| Method | Path                       | Body                     | Returns                        |
|--------|----------------------------|--------------------------|--------------------------------|
| GET    | `/api/employees`           |                          | `200` `EmployeeDetails[]`       |
| GET    | `/api/employees/{id}`      |                          | `200` `EmployeeDetails` / `404` |
| POST   | `/api/employees`           | `CreateEmployeeRequest`  | `201` `EmployeeDetails`         |
| PUT    | `/api/employees/{id}`      | `UpdateEmployeeRequest`  | `200` `EmployeeDetails` / `404` |
| DELETE | `/api/employees/{id}`      |                          | `204` / `404`                   |


## Architecture

```
src/app/                                <-- application root
├── app.module.ts                       <-- root NgModule
├── app-routing.module.ts               <-- routes: /employees, /add, /details/:employeeId
├── app.component.*                     <-- shell + <router-outlet>
└── employee/                           <-- feature module
    ├── api/                            <-- PUBLIC contract of the module
    │   ├── behavior/                   <-- use-case interfaces (ports) + InjectionTokens
    │   │   ├── CreateEmployee
    │   │   ├── DeleteEmployee
    │   │   ├── FindAllEmployees
    │   │   ├── FindEmployeeById
    │   │   └── UpdateEmployee
    │   ├── controller/                 <-- Angular components (HTTP-equivalent entry points)
    │   │   ├── employee-list/
    │   │   ├── employee-details/
    │   │   ├── create-employee/
    │   │   └── update-employee/
    │   └── model/                      <-- DTOs (matched 1:1 with backend names)
    │       ├── CreateEmployeeRequest
    │       ├── EmployeeDetails
    │       └── UpdateEmployeeRequest
    ├── internal/                       <-- PRIVATE implementation
    │   └── EmployeeService             <-- implements every port (the adapter)
    └── employee.providers.ts           <-- wires every port token to EmployeeService
```

### The two rules

1. **Components depend on port tokens, not the service class.** Each port is an `interface` plus a sibling `InjectionToken`. Components call `inject(FIND_ALL_EMPLOYEES)`, never `inject(EmployeeService)`. The component code physically does not import `EmployeeService`.

2. **Cross-port wiring goes through `employee.providers.ts`.** `EmployeeService` implements all five port interfaces. Each token is provided via `useExisting: EmployeeService`, so Angular DI returns the same singleton for every port — equivalent to the backend's `EmployeeService implements N interfaces` pattern.

Component-local state is held in **signals** (`signal<T>()`), so updates from subscribe callbacks trigger the view to re-render reliably without leaning on zone.js change detection.

### Why this pattern

- **Dependency inversion at the module boundary.** Both the components (high-level: UI events) and the service (low-level: HTTP) depend on abstractions in `behavior/`. Neither owns the other.
- **Interface segregation by use case.** One port per operation, not a god service. Components depend only on what they call.
- **DTO decoupling.** `EmployeeDetails` / `CreateEmployeeRequest` / `UpdateEmployeeRequest` match the API contract exactly. A schema change on the server is a one-place edit on the client.
- **Testability.** Replace any port with a mock in two lines: provide a different value for the token in `TestBed.configureTestingModule`.

### Adding another module

```
src/app/
├── employee/        (existing)
├── department/      (new feature, sibling)
│   ├── api/
│   │   ├── behavior/
│   │   ├── controller/
│   │   └── model/
│   ├── internal/
│   └── department.providers.ts
└── app.module.ts                       <-- spread department.providers.ts here
```

If `department` ever needs employee data, its service injects `FIND_ALL_EMPLOYEES` (a port token from `employee/api/behavior/`). It never imports `EmployeeService` directly because nothing outside `employee/internal/` should know that class exists.

## Tests

```
src/app/
├── app.component.spec.ts                       Smoke test for the shell
└── employee/
    ├── api/controller/
    │   ├── employee-list/employee-list.component.spec.ts
    │   ├── employee-details/employee-details.component.spec.ts
    │   ├── create-employee/create-employee.component.spec.ts
    │   └── update-employee/update-employee.component.spec.ts
    └── internal/
        └── employee.service.spec.ts            HTTP contract tests for every port
```

`employee.service.spec.ts` uses Angular's `HttpTestingController` to assert exact method, URL, and body for every port operation without making real network calls.

The component specs each provide a Jasmine spy as the value for the relevant port `InjectionToken`, so the component under test exercises real Angular DI but never hits the network. Same testability story as the backend's `EmployeeService implements N interfaces` — swap the implementation, get free isolation.

Run them:

```bash
npm test                                # interactive, watches for changes
npm run test:ci                         # one-shot headless (CI-friendly)
```

## Purpose

This repo is intentionally a study artifact, not a product. The goal is twofold:

1. **A scaffolding template** I can clone (or copy structurally) when starting any new Angular SPA. The decisions — feature module layout, port/adapter wiring through `InjectionToken`s, signals for reactive state, `provideHttpClient()` setup, environment config, test infrastructure — are made here so a new project starts from a known-good baseline.
2. **A study guide** anchored in real, runnable code. The companion [STUDY_GUIDE.md](./STUDY_GUIDE.md) walks through the bootstrap lifecycle, dependency injection, the user-action lifecycle, and each layer of the stack, with file references back into this codebase. Reading the docs and stepping through the code together is how the underlying mental model takes shape.

Use it as a reference when you're learning Angular from first principles, building a new SPA, or preparing to talk through a frontend architecture in an interview.
