# Agent Guide: misskey-restrict

This repository implements **MISSKEY_RESTRICT**, a strict mutual-consent private network mode for Misskey where no content is visible unless both users have a mutual follow relationship.

## 🛠 Developer Commands

### Build & Run
- **Full Build**: `pnpm build`
- **Backend Build**: `pnpm --filter backend build` (outputs to `packages/backend/built/boot/`)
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
- **Create Migration**: `pnpm --filter backend typeorm migration:create ./migration/Name`

### Kubernetes Deployment
- **Apply Base**: `kubectl apply -k k8s/base/`
- **Apply Production**: `kubectl apply -k k8s/overlays/production/`
- **Verify Pods**: `kubectl get pods -n misskey`
- **Restart**: `kubectl rollout restart deployment/misskey -n misskey`

## 🏗 Architecture: MISSKEY_RESTRICT

### Core Logic
- **Access Service**: `packages/backend/src/core/RelationAccessService.ts`
  - Contains the `checkMutualRelation` logic.
  - Uses Redis for caching relationship checks to prevent DB bottlenecks.
  - **CRITICAL**: Must be registered as a provider in `CoreModule.ts` and `RepositoryModule.ts`.

### Security Surface
- **API Endpoints**: Secured by integrating `RelationAccessService` into controllers (Timelines, Notes, Users, Search).
- **Media/Files**: Secured in `packages/backend/src/server/file/FileServerDriveHandler.ts` via auth + mutual relation check for `/files/:key`.
- **SSR/Feeds**: Secured to prevent leakage via search engines or external links.
- **Frontend**: Adapted in `packages/frontend/src/pages/` to hide discovery features (Explore, Public Timelines) when restrict mode is active.

### Admin Control
- **API**: `packages/backend/src/server/api/endpoints/admin/update-meta.ts` (toggles `enableRestrictMode` and `silentFollows`).
- **UI**: `packages/backend/src/pages/admin/settings.vue` (Admin → Federation settings).
- **Read Path**: `packages/backend/src/server/api/endpoints/admin/meta.ts` must include new fields in the response object.

## ⚠️ Critical Quirks & Gotchas

### Backend Build System
- **Build Tool**: Uses `rolldown` (not webpack/vite).
- **Output Directory**: Backend builds to `packages/backend/built/boot/` (not `built/`).
- **Entry Point**: The container expects `built/boot/entry.js` (configured in `package.json` and `rolldown.config.ts`).
- **Submodules**: The frontend depends on the `fluent-emojis` submodule. Ensure it is initialized: `git submodule update --init --recursive`.
- **Package Manager**: Uses `pnpm` (version 10.33.0).

### NestJS Module Architecture
- **Adding a new Service**: If you create a service (e.g., `RelationAccessService`), you must:
  1. Add it to `providers` array in `CoreModule.ts`
  2. Add it to `exports` array in `CoreModule.ts` (if needed by other modules)
  3. If used in API endpoints, ensure `RepositoryModule` is imported in `EndpointsModule.ts`
- **DI Symbols**: Custom services need a DI symbol in `di-symbols.ts` and provider definition in `RepositoryModule.ts`.

### Adding New Meta/Admin Settings
When adding a new admin toggle/setting (e.g., `enableRestrictMode`, `silentFollows`), you must update **4 places**:
1. **Entity**: `packages/backend/src/models/Meta.ts` - Add the column
2. **Migration**: Create TypeORM migration to add the DB column
3. **API Write**: `packages/backend/src/server/api/endpoints/admin/update-meta.ts` - Add to paramDef and save logic
4. **API Read**: `packages/backend/src/server/api/endpoints/admin/meta.ts` - Add to response schema and return object
5. **Public API**: `packages/backend/src/core/entities/MetaEntityService.ts` - Add to `pack()` method
6. **JSON Schema**: `packages/backend/src/models/json-schema/meta.ts` - Add to schema for validation

### K8s Deployment
- **Rapid Iteration**: The deployment uses `hostPath` volumes for development:
  - `/root/devIronMenth/misskey-restrict/built` → `/misskey/built` (frontend assets)
  - `/root/devIronMenth/misskey-restrict/packages/backend/built` → `/misskey/packages/backend/built` (backend code)
  - This allows updating the app by rebuilding locally without pushing new images.
- **Network Policy**: Strict `deny-all` by default. DNS (port 53 UDP/TCP) MUST be explicitly allowed for `initContainers` to resolve DB/Redis hostnames.
- **Config**: `initContainers` handle the transformation of `default.yml` using environment variables (e.g., `MK_DB_PASS`).
- **Database**: PostgreSQL and Redis run as in-cluster Deployments with PVCs.

### Database Direct Access
If migrations fail or you need to manually fix schema:
```bash
kubectl exec -n misskey <postgres-pod> -- psql -U misskey -d misskey -c "ALTER TABLE meta ADD COLUMN ..."
```

## 📂 Project Boundaries
- `packages/backend`: The core Node.js/TypeScript server (Fastify/NestJS style).
  - Entry: `src/boot/entry.ts`
  - Built to: `built/boot/`
- `packages/frontend`: The Vue.js client application.
- `packages/misskey-js`: The official TypeScript client library.
- `k8s/`: Kubernetes manifests (Base and Overlays).

## 🔧 Common Issues

### "Nest can't resolve dependencies of..."
- The service is not registered in the module's `providers` array.
- Check `CoreModule.ts` for core services, `EndpointsModule.ts` for API dependencies.

### "column MiMeta.xxx does not exist"
- Database schema is out of sync with entities.
- Run `pnpm migrate` or manually add the column via psql.

### Backend changes not reflecting in K8s
- Ensure you rebuilt: `pnpm --filter backend build`
- Check that `packages/backend/built/boot/` contains the new files.
- Restart the deployment: `kubectl rollout restart deployment/misskey -n misskey`

### Admin settings not persisting
- Verify the field is returned by `admin/meta` endpoint (read path).
- Verify the field is saved in `admin/update-meta` (write path).
- Check that the entity has the column and the DB schema matches.
