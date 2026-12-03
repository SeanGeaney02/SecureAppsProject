# What each part does

## Request flow
1. The browser sends a request such as `GET /tasks`.
2. Express matches the request to `src/routes/tasks.js`.
3. `requireAuth` checks that the session contains a logged-in user.
4. The route runs a parameterised SQLite query.
5. The route renders an EJS template using the returned data.
6. The browser receives HTML and displays the page.

## Main diagrams you can create from this baseline
- Architecture: Browser -> Express routes/middleware/services -> SQLite
- ERD: users 1-to-many tasks; tasks 1-to-many checklist_items; users 1-to-many security_logs
- Class/module diagram: app, auth routes, task routes, admin routes, authentication middleware, task service, logging service, database
- Sequence diagram: login or create task
- Use cases: register, authenticate, manage task, search tasks, complete checklist, manage session, review logs

## Baseline security notes
This baseline already uses password hashing, parameterised queries, EJS escaped output, sessions, ownership checks and role checking. It is not the final secure branch because the final version still needs the project's full documented control set, including CSRF protection, security headers/CSP, stronger session handling, rate limiting, validation strategy, security testing and formal before/after evidence.

When making the insecure branch, change only the specific isolated areas required by the brief. Keep a clean copy of main and do not expose the insecure branch publicly.
