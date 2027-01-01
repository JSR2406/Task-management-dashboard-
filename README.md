# Task Management Dashboard

Next.js 16 / TypeScript review workspace for task tracking. The current review
mode is explicitly local: enter synthetic tasks, edit/delete them, view progress,
assignee workload, priority and deadlines. No simulated or genuine Teable sync.
Data is held in browser sessionStorage (survives reload in the same tab, usually
ends on close; duplicate/opener tabs may clone initial state). It is not an
authenticated user account, durable backend, shared workspace, or private-task
storage. Clear this tab from the dashboard. Do not enter real or sensitive data.

## Run locally

```sh
npm ci
npm test
npm run dev
```

Use the Create task form and View all tasks dialog. A successful edit or
deletion refreshes the dashboard from local storage; failed storage, validation
or missing IDs surface errors. Max 100 tasks and 1M serialized characters.

## Safety and release gates

The old unauthenticated Teable reads/writes and embedded development credential
are disconnected. No provider calls, no analytics or external error reporting
from the application. See teable.md for future integration requirements. Rotate
the previously committed provider credential; source cleanup does not revoke it
or remove history. Before production, implement authenticated tenant membership,
authorized CRUD and database policies, transactions/concurrency, auditing,
backups, security/CSP review, browser tests and realistic load testing. This
branch is a synthetic review workspace, not production-ready.
