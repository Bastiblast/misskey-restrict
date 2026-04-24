# Agent Guide: misskey-restrict

This repository implements **MISSKEY_RESTRICT**, a strict mutual-consent private network mode for Misskey where no content is visible unless both users have a mutual follow relationship.

## 🛠 Developer Commands

### Build & Run
- **Full Build**: `pnpm build`
- **Backend Build**: `pnpm --filter backend build`
- **Frontend Build**: `pnpm --filter frontend build`
- **Start Server**: `pnpm start` (requires `pnpm compile-config` first)
- **Dev Mode**: `pnpm dev`

### Testing & Quality
- **Typecheck (Backend)**: `pnpm --filter backend typecheck`
- **Lint**: `pnpm lint`
- **Unit Tests**: `pnpm --filter backend jest`
- **E2E Tests**: `pnpm --filter backend jest:e2e`

### Database
- **Migrate**: `pnpm migrate`
- **Revert**: `pnpm revert`

### Kubernetes Deployment
- **Apply Base**: `kubectl apply -k k8s/base/`
- **Apply Production**: `kubectl apply -k k8s/overlays/production/`
- **Verify Pods**: `kubectl get pods -n misskey`

## 🏗 Architecture: MISSKEY_RESTRICT

### Core Logic
- **Access Service**: `packages/backend/src/core/RelationAccessService.ts`
  - Contains the `checkMutualRelation` logic.
  - Uses Redis for caching relationship checks to prevent DB bottlenecks.

### Security Surface
- **API Endpoints**: Secured by integrating `RelationAccessService` into controllers (Timelines, Notes, Users, Search).
- **Media/Files**: Secured in `packages/backend/src/server/file/FileServerDriveHandler.ts` via auth + mutual relation check for `/files/:key`.
- **SSR/Feeds**: Secured to prevent leakage via search engines or external links.
- **Frontend**: Adapted in `packages/frontend/src/pages/` to hide discovery features (Explore, Public Timelines) when restrict mode is active.

### Admin Control
- **API**: `packages/backend/src/server/api/endpoints/admin/update-meta.ts` (toggles `enableRestrictMode` and `silentFollows`).
- **UI**: `packages/frontend/src/pages/admin/settings.vue` (Admin → Federation settings).

## ⚠️ Critical Quirks & Gotchas

### K8s Deployment
- **Rapid Iteration**: The deployment uses a `hostPath` volume for the `built` directory:
  - Host path: `/root/devIronMenth/misskey-restrict/built`
  - Container path: `/misskey/built`
  - This allows updating the app by rebuilding locally without pushing new images.
- **Network Policy**: Strict `deny-all` by default. DNS (port 53 UDP/TCP) MUST be explicitly allowed for `initContainers` to resolve DB/Redis hostnames.
- **Config**: `initContainers` handle the transformation of `default.yml` using environment variables (e.g., `MK_DB_PASS`).

### Build System
- **Submodules**: The frontend depends on the `fluent-emojis` submodule. Ensure it is initialized: `git submodule update --init --recursive`.
- **Package Manager**: Uses `pnpm` (version 10.33.0).

## 📂 Project Boundaries
- `packages/backend`: The core Node.js/TypeScript server (Fastify/NestJS style).
- `packages/frontend`: The Vue.js client application.
- `packages/misskey-js`: The official TypeScript client library.
- `k8s/`: Kubernetes manifests (Base and Overlays).
