# Web Frontend

React application built with Vite and Tailwind CSS. The client includes sign-in, role-specific workspaces, Super Admin user provisioning, profile settings, and session management. Operational data views will become available when the corresponding business APIs are added to the backend.

## Run locally

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` to the backend origin if it is not `http://localhost:4000`. Configure the backend's `CORS_ORIGINS` to include the Vite origin, typically `http://localhost:5173`.

## Source structure

- `src/components/`: reusable UI controls and application layout.
- `src/context/`: authenticated session state and API access.
- `src/features/roles/`: role-specific workspace entry points.
- `src/pages/`: routed authentication, dashboard, user, profile, and session screens.
- `src/lib/`: API transport and shared role utilities.