# Angular UI Study Guide

A structured deep-dive into how this app actually works, from the moment the browser requests `index.html` to the moment a button click updates a row in the table. Use this as a checklist while studying the codebase. Update it as you learn so it stays your reference, not mine.

The goal is to be able to narrate this app end-to-end in an interview without hand-waving. Five minutes, no slides, no memorization. Just understanding.

This guide mirrors the structure of [employee-api/STUDY_GUIDE.md](../employee-api/STUDY_GUIDE.md). Same four phases, parallel concepts.

---

## How to use this guide

Each phase has three parts:

- **Concepts** — what to learn
- **Read in this project** — exact files where the concept appears
- **Prove you understand** — a small exercise to verify

Don't move to the next phase until you can explain the current one out loud to a rubber duck. Skipping ahead means you'll hit gaps later that are hard to backfill.

---

## Phase 1 — Bootstrap lifecycle

What happens between the browser GETting `http://localhost:4200/` and the moment the employee list table appears.

### Concepts

- **Angular CLI's dev server** (`ng serve` / `npm start`) compiles the TypeScript with the AOT compiler, bundles everything with esbuild, and serves the result on port 4200 with hot reload watching your source files.
- **`index.html` is the entry point.** Browser requests it, the server responds with HTML containing `<app-root></app-root>` and `<script>` tags for the bundles. The `<app-root>` element is currently empty — Angular fills it in.
- **`main.ts` is the JavaScript entry point.** It runs after the bundles load. It imports `AppModule` and calls `platformBrowser().bootstrapModule(AppModule)`.
- **`platformBrowser()`** initializes the AOT-compiled platform (no JIT compiler shipped). It's the lightweight modern alternative to `platformBrowserDynamic()`.
- **`bootstrapModule(AppModule)`** instantiates the root NgModule. Angular reads its `declarations`, `imports`, `providers`, and `bootstrap` arrays, builds a dependency graph, and instantiates the `AppComponent`.
- **Component scanning is decided at compile time** (not runtime, unlike Spring). Whatever you put in `declarations` is what the module knows about.
- **Routing kicks in.** `AppRoutingModule` registers the routes. The browser's URL is read; `''` redirects to `/employees` (per our config); `EmployeeListComponent` is instantiated and rendered into `<router-outlet>`.
- **The list component's `ngOnInit` runs.** It calls `findAllEmployees.findAllEmployees()`, which makes an HTTP GET to the API, gets the rows, populates the `employees` signal, and the template re-renders.
- **The DOM finalizes.** User sees three rows of seed data.

### Read in this project

- `src/index.html` — the static HTML the browser receives
- `src/main.ts` — Angular's bootstrap entry
- `src/app/app.module.ts` — root module: declarations, imports, providers, bootstrap target
- `src/app/app.component.{ts,html}` — the root component rendered into `<app-root>`
- `src/app/app-routing.module.ts` — routes
- `src/app/employee/api/controller/employee-list/employee-list.component.ts` — what loads at the default route

### Prove you understand

Open DevTools → Network tab. Reload the page (`Cmd+Shift+R`). Watch the requests:

1. `GET /` returns `index.html`
2. `GET /main.js`, `polyfills.js`, `runtime.js`, `styles.css` (the Angular bundles)
3. (a moment later) `GET http://localhost:8080/api/employees` (the data fetch from `ngOnInit`)

Identify each one and explain what code path triggered it. Run with `npm start -- --verbose` to see the build output.

---

## Phase 2 — DI wiring

How `EmployeeListComponent` ended up with a working implementation injected through `inject(FIND_ALL_EMPLOYEES)` even though the component never asks for `EmployeeService`.

### Concepts

- **Hierarchical injector tree.** Angular has a tree of injectors that mirrors the component tree. Each injector can provide bindings for tokens. When a component asks for a dependency, Angular walks up the tree until it finds a provider.
- **Tokens identify what to inject.** A token is either a class (`EmployeeService`) or an `InjectionToken<T>` (`FIND_ALL_EMPLOYEES`). The token is what the consumer asks for; the provider says how to satisfy it.
- **Providers tell Angular how to satisfy a token.** Forms:
   - `useClass: SomeClass` — instantiate `SomeClass` (default if you list a class directly)
   - `useExisting: AnotherToken` — reuse the value provided for a different token
   - `useValue: someObject` — use this exact object/value
   - `useFactory: () => something` — call the factory to produce the value
- **`{ provide: FIND_ALL_EMPLOYEES, useExisting: EmployeeService }`** is the magic line in `employee.providers.ts`. It says: "when something asks for `FIND_ALL_EMPLOYEES`, give it the same instance that satisfies `EmployeeService`." That's how one `EmployeeService` instance lights up five port tokens.
- **`@Injectable({ providedIn: 'root' })`** is the shorthand for "register this class with the root injector." `EmployeeService` uses it. So Angular knows about `EmployeeService` even before `employee.providers.ts` runs.
- **`inject()` in property initializers** is Angular 14+ syntax. Equivalent to constructor injection but cleaner. Runs in the component's injection context during construction.
- **Standalone directives like `RouterOutlet`** can be imported individually into a component or NgModule's `imports` array — no need to import the whole `RouterModule`.

### Read in this project

- `src/app/employee/employee.providers.ts` — the `useExisting` magic
- `src/app/employee/api/behavior/find-all-employees.ts` — port = interface + token
- `src/app/employee/internal/employee.service.ts` — class that implements every port
- `src/app/employee/api/controller/employee-list/employee-list.component.ts` — `inject(FIND_ALL_EMPLOYEES)` in action
- `src/app/app.module.ts` — where `employeeProviders` is spread into the root providers array

### Prove you understand

In `employee-list.component.ts`, change `inject(FIND_ALL_EMPLOYEES)` to `inject(EmployeeService)`. Notice that:

1. The TypeScript compiler refuses (the component doesn't import `EmployeeService` — it shouldn't have access to a class in `internal/`).
2. Even if you import it, the test specs that mock `FIND_ALL_EMPLOYEES` would fail because the component is now coupled to the implementation.

Revert the change. Now you understand why the indirection exists.

Then read `useExisting` vs `useClass`:
- With `useClass: EmployeeService` for each port, you'd get **five separate instances** of `EmployeeService`.
- With `useExisting: EmployeeService`, you get **one instance** referenced five times.

Verify by changing one to `useClass` temporarily and inspecting `===` identity in a debugger.

---

## Phase 3 — User action lifecycle

Trace one user action end to end: clicking the **Delete** button on a row.

### Concepts

- **Event bindings** like `(click)="askToDelete(employee.employeeId!)"` register a DOM event listener that calls a component method.
- **Signal-based state** (`pendingDeleteId.set(...)`) updates a signal, which Angular tracks. Any template expression that reads `pendingDeleteId()` is re-evaluated on the next change-detection cycle.
- **Change detection** runs after every async operation that's tracked by `zone.js` (or, for signals, when the signal changes). Angular re-evaluates template expressions and updates the DOM if the values differ.
- **The user clicks "Yes, delete"**, which calls `confirmDelete(employeeId)`.
- **`confirmDelete` calls `deleteEmployee.deleteEmployee(employeeId)`** through the `DELETE_EMPLOYEE` port. Spring DI returns the `EmployeeService` singleton.
- **`HttpClient.delete()` returns a cold Observable.** Nothing happens until `.subscribe()` is called.
- **`.subscribe()` triggers the actual HTTP request.** `HttpClient` uses the `XmlHttpRequest` API (or `fetch` if configured) to send the DELETE.
- **The browser sends a CORS preflight** if needed (it isn't here because DELETE is a "simple" method without custom headers, but the API has `@CrossOrigin(origins = "http://localhost:4200")` either way).
- **The API processes the request** through its own request lifecycle (DispatcherServlet → controller → behavior interface → service → repository → Hibernate → SQL → DB).
- **The API returns 204 No Content.**
- **HttpClient's Observable emits `null`** (because there's no body) and completes.
- **The `next` callback runs**, calling `pendingDeleteId.set(null)` and `reloadData()`.
- **`reloadData()` fires another HTTP GET** which populates `employees.set(...)`.
- **Both signals trigger change detection.**
- **The template re-renders the table** without the deleted row.

### Read in this project

Trace this manually:

1. `employee-list.component.html` — find the `(click)="confirmDelete(...)"` binding
2. `employee-list.component.ts` — find `confirmDelete()`
3. `delete-employee.ts` (port) — the interface contract
4. `employee.service.ts` — the implementation that calls `HttpClient.delete()`
5. `employee.providers.ts` — the wiring that makes step 3 → step 4 work
6. Open DevTools → Network → click Delete → watch the DELETE request fire

Add `console.log` at each step. See it in DevTools console.

### Prove you understand

Set a breakpoint in `confirmDelete()`. Click "Yes, delete" on a row. Step through (F11):

1. Land on `this.deleteEmployee.deleteEmployee(employeeId)` — note that `this.deleteEmployee` is typed as `DeleteEmployee` (the interface) but the actual object is `EmployeeService`
2. Step into the call → land in `EmployeeService.deleteEmployee()`
3. Step into `this.http.delete(...)` → see Angular's HttpClient internals
4. Step out, back to your subscribe handler
5. Watch the `next` callback get called when the response arrives
6. Step into `pendingDeleteId.set(null)` and `reloadData()`
7. Watch the template re-render after `employees.set(...)`

If you can do this without getting lost, you understand the lifecycle.

---

## Phase 4 — Component deep dives

Now go layer by layer. These are the topics interviewers will dig on.

### NgModule (`app.module.ts`)

- `@NgModule` wraps a chunk of your app: components it owns (`declarations`), other modules it uses (`imports`), services it provides (`providers`), and the root component to bootstrap (`bootstrap`).
- Why NgModule and not standalone? Standalone components are the modern recommendation, but NgModule is still fully supported and lets you teach the older pattern by example. You can migrate to standalone later, file-by-file.
- `provideHttpClient()` is the modern replacement for `HttpClientModule`. Lives in `providers`, not `imports`.

### Component (`@Component(...)` files)

- `@Component({ selector, templateUrl, styleUrls, standalone })` — the metadata Angular needs to register the component.
- `selector: 'app-employee-list'` — the HTML tag that triggers this component.
- `standalone: false` — opts the component into NgModule architecture (must be declared in some module's `declarations`). `true` would skip declarations and let the component be imported directly.
- Lifecycle hooks: `ngOnInit` (after first render), `ngOnDestroy` (cleanup), `ngOnChanges` (when `@Input` properties change), `ngAfterViewInit` (after child views init), and a few more.
- Templates support: interpolation `{{ value }}`, property bindings `[disabled]="!form.valid"`, event bindings `(click)="onClick()"`, two-way bindings `[(ngModel)]="value"`, structural directives (`*ngIf`, `*ngFor`).

### Templates and structural directives

- `*ngIf="condition"` adds/removes elements from the DOM based on a boolean.
- `*ngIf="employee() as e"` — read the signal and bind its value to a local template variable `e` for use in the rest of the block.
- `*ngFor="let item of items"` — repeats a block for each element in an iterable. Uses change detection to add/remove DOM nodes as the list changes.
- Bracket vs paren bindings:
  - `[prop]="value"` — set a property to the result of the expression
  - `(event)="handler($event)"` — call the handler when the DOM event fires
  - `[(ngModel)]="value"` — two-way bind a form input

### Forms (template-driven, what we use)

- `FormsModule` provides `ngModel` and the `ngForm` directive.
- `<form #f="ngForm">` exposes the form's state as `f`. `f.valid`, `f.invalid`, `f.touched` etc.
- `[(ngModel)]="model.field"` two-way binds an input to a property on a model.
- `name="..."` attribute is required when using ngModel inside a form (Angular needs it to track the field).
- We don't use Reactive Forms in this project, but they exist (`FormControl`, `FormGroup`, `FormBuilder`) and are preferred for complex/dynamic forms.

### Services (`@Injectable`)

- `@Injectable({ providedIn: 'root' })` makes the class a singleton in the root injector.
- Tree-shakeable: if nothing references the service, it gets removed from the bundle.
- A service can implement port interfaces (like `EmployeeService` implements `FindAllEmployees`, `CreateEmployee`, etc.). The compiler checks the contract.
- Constructor injection (`constructor(private http: HttpClient) {}`) is the classic pattern. `inject()` in property initializers is the modern alternative.

### Ports (InjectionTokens)

- `new InjectionToken<T>('Name')` creates a token typed by `T`.
- The token's value is decided by a provider in the injector tree.
- Components inject `inject(TOKEN)` and get back something of type `T`.
- The pattern lets you swap implementations (mock for tests, in-memory for offline mode, etc.) by changing one provider.

### Signals (`signal<T>(initial)`)

- A signal is a reactive primitive: a value plus a way to subscribe to changes.
- `mySignal()` reads the current value (this also tracks the read for change detection).
- `mySignal.set(newValue)` replaces the value and notifies anything that read it.
- `mySignal.update(fn)` updates based on the current value.
- `computed(() => ...)` derives a signal from other signals (memoized).
- `effect(() => ...)` runs a side effect whenever the signals it reads change.
- Signals integrate with Angular's change detection. Updates trigger the view to re-render automatically without zone.js intervention. That's why we use them for `employees`, `pendingDeleteId`, `created`, `updated`, `employee` instead of plain class fields.

### RxJS Observables

- `Observable<T>` is a stream of zero or more values over time.
- `subscribe({ next, error, complete })` consumes the stream.
- `HttpClient` returns Observables for HTTP calls. They're **cold** — nothing happens until you subscribe.
- Operators: `map`, `filter`, `switchMap`, `catchError`, `tap`, etc. They return new Observables and let you build pipelines (we don't use them much here, but they're the bread and butter of complex async work).
- Memory leaks: long-lived Observables need to be unsubscribed. Easy traps: subscribing in `ngOnInit` without unsubscribing in `ngOnDestroy`. Mitigations: `async` pipe (auto-unsubscribes), `takeUntilDestroyed()` operator, signals (don't have this issue).

### HttpClient

- The Angular wrapper around browser `XmlHttpRequest`. Returns Observables.
- `http.get<T>(url)` — typed GET, deserializes JSON automatically.
- `http.post<T>(url, body)` — POST with JSON body.
- `http.delete<void>(url)` — DELETE; the `<void>` says "don't expect a body."
- Headers, query params, response types: configurable per call via the second argument.
- Interceptors (not used here): wrap every request to add auth headers, log, retry, etc. Use `withInterceptors([authInterceptor])` in the providers.

### Routing (`@angular/router`)

- `RouterModule.forRoot(routes)` registers routes at the app root.
- Routes are objects with `path`, `component`, optional `redirectTo`, `canActivate`, etc.
- `:employeeId` in a path is a parameter. Read via `ActivatedRoute.snapshot.params`.
- `Router.navigate(['edit', id])` programmatic navigation.
- `[routerLink]="['/employees']"` declarative navigation in templates.
- `<router-outlet>` is the placeholder where Angular renders the matched component.
- `provideRouter([])` is the modern provider-based way to register routes.

### Change detection

- Angular's job is to keep the DOM in sync with the component state.
- Default: zone-based. `zone.js` patches every async API (setTimeout, Promise, XHR, etc.). When any of them resolves, Angular runs change detection on the entire app.
- `OnPush` strategy: only run change detection when an `@Input` reference changes, an event handler fires, or a signal updates.
- Signals: change detection runs only when a signal that's read in a template is set.
- We don't override the default for this project — works fine with signals as the primary state mechanism.

### Testing

- `TestBed.configureTestingModule({...})` bootstraps a fake module just for the test.
- `TestBed.createComponent(MyComponent)` produces a `ComponentFixture` you can poke and assert against.
- `fixture.detectChanges()` runs change detection (necessary to trigger `ngOnInit` and propagate updates to the DOM).
- `HttpTestingController` (via `provideHttpClientTesting()`) intercepts every `HttpClient` call and lets you assert and respond per request.
- `provideHttpClient()` + `provideHttpClientTesting()` is the modern replacement for `HttpClientTestingModule`.
- Mock a port by providing a Jasmine spy for its token: `{ provide: FIND_ALL_EMPLOYEES, useValue: spy }`.

---

## Suggested exercises

Once you can explain everything above, prove it by extending the project:

1. **Add a search field** to the employee list. Filter rows by first or last name as the user types. Use a signal for the search term and `computed` for the filtered list.
2. **Add validation** to the create form: require a valid email address, show inline error messages when fields are touched and invalid. Use the template-driven form's `f.controls['email'].errors`.
3. **Add an HTTP interceptor** that logs every request URL and response status to the console. Wire it via `provideHttpClient(withInterceptors([loggingInterceptor]))`.
4. **Convert one component to standalone** (drop `standalone: false`, move imports into the component's own `imports` array). Watch the test for that component still pass with no test changes.
5. **Add an EmployeeFormComponent** that the create AND update components reuse. Demonstrates `@Input` and `@Output` for parent-child communication.
6. **Add a toast notification service** that shows transient success/error messages. Use a signal for the toast queue and an effect to auto-dismiss after 3 seconds.
7. **Add unsubscribe handling** to the long-lived subscriptions using `takeUntilDestroyed()`. Verify with the `ng test --code-coverage` flag that you've covered the cleanup paths.
8. **Replace template-driven forms with reactive forms** in the create component. Compare the two styles.
9. **Build a second feature module** (`department/`) following the same `api/` + `internal/` + `providers.ts` pattern. Wire it to a backend endpoint and demonstrate that the architecture scales without restructuring.
10. **Migrate from Karma to Vitest** using `@analogjs/vitest-angular`. Same tests, faster runner.

Each exercise teaches a specific Angular concept. Do them in order; the difficulty rises.

---

## Glossary (build out as you go)

| Term | What it means here |
|---|---|
| Component | A reusable UI piece: class + template + styles, registered via `@Component`. |
| Module | A grouping of declarations, imports, providers, and bootstrap targets. |
| Service | An `@Injectable` class, typically a singleton, used for cross-component logic. |
| Directive | Behavior attached to an element (`*ngIf`, `routerLink`, custom `@Directive`s). |
| Pipe | A pure transformation in templates (`{{ value | uppercase }}`). |
| Injector | The thing that creates and caches instances based on providers. |
| Token | A unique identifier for what's being provided (a class or `InjectionToken`). |
| Provider | A recipe telling the injector how to satisfy a token. |
| Observable | An RxJS stream of zero-or-more values over time. |
| Subscription | The active connection to an Observable. Must be cleaned up to avoid leaks. |
| Signal | A reactive container for a value. Reads are tracked, writes notify readers. |
| Effect | A side-effect function that re-runs whenever the signals it reads change. |
| Change detection | The process Angular uses to compare component state to DOM and update what differs. |
| Zone | An execution context (zone.js) Angular uses to know when async work has finished. |
| AOT | Ahead-Of-Time compilation. Angular compiles templates at build time. |
| JIT | Just-In-Time compilation. Templates compile in the browser. Slower, larger bundle. |
| Tree shaking | Removing unused exports from the final bundle. |
| Standalone component | A component declared without an NgModule. The modern Angular default. |
| Template-driven form | Form managed via directives (`ngModel`, `ngForm`) in the template. |
| Reactive form | Form managed in code via `FormControl`, `FormGroup`. Better for dynamic shapes. |
| Port | An interface (and InjectionToken) describing what a module can do. |
| Adapter | The concrete implementation of one or more ports. |

Add your own terms as you encounter them.

---

## When in doubt

- The Angular reference docs are searchable and excellent: https://angular.dev/
- The RxJS docs cover Observable operators: https://rxjs.dev/
- For testing patterns: https://angular.dev/guide/testing
- Stack Overflow + Angular Discord cover most "how do I..." questions

Keep this guide alive. When you learn something new, add it. When something becomes obvious, condense it. The point isn't to memorize this doc, it's to use it as scaffolding while the underlying mental model takes shape.
