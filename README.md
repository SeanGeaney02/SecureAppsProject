# SecureTask Baseline

A complete, deliberately small task-management/checklist web application. This is the **functional baseline** to understand and diagram before creating separate `insecure` and `secure` branches.

## Features
- Register, login and logout
- Create, view, edit, complete and delete personal tasks
- Add and tick checklist items
- Search/filter tasks
- Administrator view of users, tasks and application events
- Ownership and role checks in the baseline

## Requirements
- Node.js 20 or newer
- npm

## Run
```bash
cp .env.example .env
npm install
npm run init-db
npm start
```
Open http://localhost:3000

Default administrator created by `npm run init-db`:
- Email: `admin@securetask.local`
- Password: `Admin123!`

Change the password before using anything beyond local coursework testing. Use synthetic data only.

## Project structure
- `src/app.js` application entry point
- `src/db/database.js` database connection and schema
- `src/routes/` web routes
- `src/middleware/` authentication/authorisation middleware
- `src/services/` reusable task and logging logic
- `views/` EJS pages
- `public/` CSS and browser JavaScript
- `scripts/init-db.js` creates/reset seeds the database
- `tests/` basic unit tests

## Recommended branch workflow
1. Keep this version on `main` as the working baseline.
2. Create `insecure` from `main` and add only the brief's controlled vulnerabilities.
3. Create `secure` from `main` and add the documented mitigations and additional controls.
4. Never deploy the insecure branch publicly.
