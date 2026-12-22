# Kedem frontend

Standalone static Next.js frontend for Kedem Innovation.

## Run locally

```powershell
npm install
npm run dev
```

## Build for hosting

```powershell
npm run build
```

The static site is generated in `out/`. Upload that directory to a static
hosting provider. The routes are emitted as directories with `index.html`.

Site copy and contact details are in
`src/features/marketing/lib/site-content.ts`. The contact form opens an email
draft and requires a contact email to be configured there; it does not send
submissions to a server.
