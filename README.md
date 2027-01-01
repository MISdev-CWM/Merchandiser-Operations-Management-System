# Merchandiser-Operations-Management-System

## Authentication Backend

The REST authentication backend for both the React web app and React Native app is in [`backend/README.md`](backend/README.md). It provides shared JWT login and refresh, role-based permissions, division and brand scope checks, profiles, sessions, and a separately gated system-provisioning API. Merchandising business APIs are intentionally out of scope.

## Web Frontend

The React and Tailwind web client is in [`web/README.md`](web/README.md). It provides role-aware workspaces, sign-in, profile and session management, and Super Admin account provisioning.

## Mobile App

The Expo and React Native merchandiser app is in [`mobile/README.md`](mobile/README.md). It provides secure sign-in, a role-aware field workspace, and account details using the shared authentication API.