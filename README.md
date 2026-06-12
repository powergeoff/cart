# Cart

A grocery shopping list PWA. Browse a catalog of items grouped by store area, build your list, and strike through items as you shop. Installable on iPhone via Safari → Add to Home Screen.

**Live app:** https://cart-8092e.web.app

---

## Tech stack

- Vite + React 18 + TypeScript
- MUI v6 (mobile-first)
- Zustand + localStorage (shopping list)
- Firebase Firestore (catalog), Auth (admin), Hosting

---

## Local development

### Prerequisites

- Node 22+ (use [nvm](https://github.com/nvm-sh/nvm): `nvm install 22`)
- Java 21+ (required by Firebase emulators — [Temurin](https://adoptium.net))
- Firebase CLI: `npm install -g firebase-tools` then `firebase login`

### First-time setup

```bash
npm install
```

### Running locally

Two terminals are needed:

**Terminal 1 — emulators:**
```bash
npm run emulators
```
Starts Firestore and Auth emulators on their default ports and imports the saved local database from `emulator-data/`. The emulator UI is available at http://localhost:4000.

**Terminal 2 — dev server:**
```bash
npm run dev
```
App runs at http://localhost:5173.

### If emulator-data is missing (fresh clone without the snapshot)

```bash
npm run emulators   # start emulators first
npm run seed        # seed Firestore with store areas + catalog items
```

---

## Environment variables

Create `.env.local` in the project root with your Firebase web app config (from Firebase Console → Project Settings → Your apps):

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

The dev server connects to the local emulators automatically — these values are only needed for production builds.

---

## Deployment

```bash
npm run build
firebase deploy
```

Or use the **Build & Deploy** VS Code task (`Cmd+Shift+B`).

### Seed production Firestore (first deploy only)

Download a service account key from Firebase Console → Project Settings → Service Accounts → Generate new private key, then:

```bash
GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json npm run seed:prod
```

---

## npm scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run emulators` | Start Firebase emulators with data persistence |
| `npm run seed` | Seed local emulator Firestore |
| `npm run seed:prod` | Seed production Firestore (requires `GOOGLE_APPLICATION_CREDENTIALS`) |
| `npm test` | Run Vitest unit tests |
| `npm run test:watch` | Run tests in watch mode |

---

## Admin

Sign in at `/admin/login` to manage the catalog and store areas. Create the admin user in Firebase Console → Authentication → Users.
