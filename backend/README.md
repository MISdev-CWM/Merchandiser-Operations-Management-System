# Authentication API

Node.js/Express authentication service for the React web client and React Native client. Both clients use the same JSON REST endpoints and bearer access tokens. The API implements JWT access/refresh tokens, bcrypt password hashing, database-backed sessions, centralized role permissions, division/brand scope checks, profile management, and system provisioning. Merchandising business endpoints are intentionally not included.

## Requirements and Setup

- Node.js 20 or newer
- MongoDB 6 or newer, locally or through a managed MongoDB service

From this directory:

```powershell
npm install
Copy-Item .env.example .env
```

Copy `.env.example` to `.env`. Set unique random values for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`; both must be at least 32 characters and different. Set `MONGODB_URI` and the allowed browser origins in `CORS_ORIGINS`. Use a unique initial password of at least 12 characters. Do not commit `.env`.

Start the service, then bootstrap the first account once with `POST /api/auth/initial-superadmin`. Set the request header `x-initialization-proof` to the exact `JWT_ACCESS_SECRET` value from this backend's `.env` file. In Postman, set the collection variable `initializationProof` to that same value; it is blank by default, so leaving it blank causes `INVALID_INITIALIZATION_PROOF`. Do not use the initial account password as the proof. Alternatively, generate the HMAC proof from the backend directory:

```powershell
node -r dotenv/config -e "const c=require('node:crypto'); process.stdout.write(c.createHmac('sha256', process.env.JWT_ACCESS_SECRET).update('ipc-sales:initial-super-admin:v1').digest('hex'))"
```

For production, build no artifacts are required; run `npm start` under a process manager. Configure TLS at the ingress/load balancer, restrict MongoDB network access, set `NODE_ENV=production`, and provision the unique indexes before serving traffic. Bootstrap is intentionally not rerunnable after the lock is completed.

## Authentication and Client Integration

`POST /api/v1/auth/login` returns an access token and a refresh token in JSON. Keep the access token in memory where practical. React Native clients should store tokens only in the platform secure credential store (for example, Keychain/Keystore-backed storage); web clients should avoid persistent JavaScript storage where the application architecture permits. Send the access token as `Authorization: Bearer <accessToken>`. Refresh tokens are bearer credentials too: never log them, put them in URLs, or share them between users. Refresh is rotated on every successful refresh; replace both client tokens with the returned pair.

Access tokens default to 15 minutes; refresh tokens default to 7 days. A logout revokes the active server-side session, so its access token stops working immediately. Password changes, password resets, account deactivation, and role changes revoke the affected user's sessions. Set `CORS_ORIGINS` to the exact browser app origins; native clients are not constrained by browser CORS.

## Roles and Access

Roles and their default permissions are defined centrally in `src/config/rbac.js`, persisted as `roles` and `permissions`, then loaded from MongoDB on every authenticated request. The five seeded roles are `super_admin`, `admin`, `brand_manager`, `report_viewer`, and `merchandiser`. User records carry assigned division IDs and brand IDs. `GET /api/v1/access/divisions/:division` and `GET /api/v1/access/brands/:brandId` provide authorization checks; resource modules should also apply the reusable `requireDivisionParam`, `requireBrandParam`, `assertDivisionAccess`, or `assertBrandAccess` middleware/helper before reading or mutating records.

Admin users require one or more of `GT`, `MT`, and `PHC`; Merchandisers require exactly one. Brand Managers require at least one authorized brand. Super Admins can access any valid division or brand. Report Viewer access is limited to the divisions assigned to that user when report modules are added.

No login role is granted `users:manage`. User, role, and permission administration is available only through `/api/v1/provisioning/*`, and every request there requires a bearer session belonging to a Super Admin. Admin, Brand Manager, Report Viewer, and Merchandiser accounts are denied. The API refuses to create another Super Admin; initial provisioning is seed-only.

## API Reference

All paths are relative to the service origin. Success payloads use `{ "data": ... }`; errors use `{ "error": { "code": ..., "message": ..., "details": [...] }, "requestId": ... }`. Password hashes, refresh-token records, and internal session IDs are never included in user responses.

### Authentication

`POST /api/v1/auth/login` (10 attempts per IP per 15 minutes):

```json
{
  "login": "merch.user@example.com",
  "password": "correct-horse-battery-staple"
}
```

Returns `200` with `accessToken`, `refreshToken`, `tokenType`, `expiresIn`, `user`, `role`, `permissions`, and `assignedDivisions`. Use the same `login` field for username or email. Invalid credentials return `401`; an inactive account returns `403`.

`POST /api/v1/auth/refresh` accepts `{ "refreshToken": "<current refresh token>" }`. On success, returns a new access/refresh pair and user scope; the old refresh token cannot be reused. Invalid, expired, or reused tokens return `401`.

`POST /api/v1/auth/logout` requires a bearer access token and returns `204`. It revokes that login session.

### Profile and Sessions

- `GET /api/v1/profile` returns the authenticated profile, role permissions, division/brand assignments, and route assignment.
- `PATCH /api/v1/profile` accepts only `{ "fullName": "...", "mobileNumber": "..." }` (one or both).
- `POST /api/v1/profile/password` accepts `{ "currentPassword": "...", "newPassword": "..." }`; all sessions are revoked and the user must sign in again.
- `GET /api/v1/profile/sessions` lists the authenticated user's sessions, marking the current one.
- `DELETE /api/v1/profile/sessions/:sessionId` revokes one of the authenticated user's sessions and returns `204`.

### Scope Checks

- `GET /api/v1/access/divisions/GT` returns `{ "data": { "allowed": true, "division": "GT" } }` for a permitted division; otherwise `403`.
- `GET /api/v1/access/brands/:brandId` checks access to a MongoDB ObjectId brand. Super Admins are allowed; Brand Managers must have that ID assigned.

Both require the `access:check` permission and a bearer token. A malformed division or brand ID returns `400`.

### System Provisioning

Every endpoint below requires a Super Admin bearer token. They are not available to Admin, Brand Manager, Report Viewer, or Merchandiser accounts.

- `GET /api/v1/provisioning/users?page=1&limit=25&role=admin&division=GT` lists users. `role` and `division` filters are optional; `limit` is capped at 100.
- `POST /api/v1/provisioning/users` creates a user:

```json
{
  "fullName": "Morgan Lee",
  "username": "morgan.lee",
  "email": "morgan@example.com",
  "mobileNumber": "+1-555-0100",
  "password": "use-a-unique-password",
  "role": "merchandiser",
  "assignedDivisions": ["GT"],
  "assignedBrandIds": [],
  "assignedRoute": null
}
```

- `GET /api/v1/provisioning/users/:userId` views a user without secrets.
- `PATCH /api/v1/provisioning/users/:userId` updates profile, role, assignments, or `isActive`. Scope constraints are revalidated; role/status changes revoke sessions.
- `POST /api/v1/provisioning/users/:userId/password-reset` accepts `{ "password": "new-unique-password" }`, revokes sessions, and returns `204`.
- `GET /api/v1/provisioning/roles` and `GET /api/v1/provisioning/permissions` list database definitions.
- `POST /api/v1/provisioning/roles` accepts `{ "slug": "warehouse_manager", "name": "Warehouse Manager", "description": "Warehouse operations role." }`.
- `PATCH /api/v1/provisioning/roles/:roleSlug` updates role name, description, or `isActive`.
- `DELETE /api/v1/provisioning/roles/:roleSlug` deletes an unused, non-system role.
- `PUT /api/v1/provisioning/roles/:roleSlug/permissions` accepts `{ "permissionIds": ["<permission ObjectId>"] }`. The `super_admin` permission set is protected from API changes.
- `POST /api/v1/provisioning/permissions` accepts `{ "slug": "inventory:read", "description": "Read inventory records." }` to add a permission for future or existing roles.

All role and permission management routes require a Super Admin bearer token. Startup seeding creates missing permissions and roles only; it does not overwrite role or permission changes stored in MongoDB.

There is deliberately no public registration endpoint, no provisioning endpoint for creating another Super Admin, and no user-management route accessible using a normal Admin or Super Admin role alone. The sole first-account bootstrap is `POST /api/auth/initial-superadmin`.

## Error and Security Behavior

Inputs are validated with strict Zod schemas, request bodies are limited to 32 KB, Helmet security headers are enabled, and login/refresh attempts are rate limited. JWTs use separate HS256 secrets, issuer/audience checks, short access-token expiry, and server-side session validation. Usernames/emails are unique and normalized; database errors are returned without internal details. Ensure TLS is used end to end and configure monitoring for repeated authentication/provisioning failures.

## Testing and API Collection

Run the access-policy unit tests with `npm test`. The importable Postman collection is `postman/merchandiser-auth.postman_collection.json`; set its `baseUrl`, then sign in and use the returned `accessToken` and `refreshToken` variables. Tests requiring a running MongoDB should use an isolated test database; no external database is used by the included unit tests.