# Kedem Innovation

Full-stack web app built with the Next.js App Router, TypeScript, and Tailwind CSS.

## Project structure

```text
src/
  app/                 Routes, layouts, and route handlers
  components/
    layout/            Shared site and dashboard layouts
    ui/                Reusable interface primitives
  config/              Non-secret application configuration
  features/
    admin/             Super-admin features
    auth/              Authentication flows
    marketing/         Public company website
  lib/                 Shared utilities
  server/              Server-only business and data-access logic
  types/               Shared TypeScript types
public/
  images/              Brand and public imagery
```

Keep credentials in environment variables and server-only code. Enforce authentication, authorization, and input validation on the server for protected operations.

## Development

- Install dependencies with `npm install`.
- Configure the environment variables from `.env.example` in `.env.local`.
- Run `npm run db:generate` to generate the Prisma client.
- `npm run dev` starts the local development server.
- `npm run lint` runs ESLint.
- `npm run typecheck` checks TypeScript.
- `npm run build` checks the production build.

The admin dashboard is available at `/admin`. It requires PostgreSQL,
Google OAuth, an allowlisted admin email, and SMTP settings. The app uses
Next.js server features, so deploy it to a Node.js-capable host rather than
static hosting.
