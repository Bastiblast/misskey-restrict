# Misskey Kubernetes Deployment

Production-ready Kubernetes manifests for deploying Misskey with PostgreSQL and Redis.

## Architecture

```
┌─────────────────┐
│   Ingress/Nginx │
│   (TLS/HTTPS)   │
└────────┬────────┘
         │
┌────────▼────────┐
│     Misskey     │ (2+ replicas)
│   (App Server)  │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌───▼───┐
│PostgreSQL│ │ Redis  │
│  (DB)   │ │ (Cache)│
└─────────┘ └────────┘
```

## Components

| Component | Type | Purpose |
|-----------|------|---------|
| misskey | Deployment + Service | Main application (Node.js) |
| misskey-postgres | Deployment + Service + PVC | PostgreSQL database |
| misskey-redis | Deployment + Service | Redis cache/queue |
| misskey | Ingress | HTTPS traffic routing |
| misskey-* | NetworkPolicy | Network segmentation |

## Prerequisites

- Kubernetes cluster (1.25+)
- kubectl configured
- Kustomize (built into kubectl 1.14+)
- Ingress controller (nginx recommended)
- cert-manager (for TLS certificates)
- StorageClass available

## Quick Start

### 1. Update Secrets

```bash
# Generate strong passwords
DB_PASSWORD=$(openssl rand -base64 32)

# Update secrets.yml
sed -i "s/CHANGE_ME_STRONG_PASSWORD/${DB_PASSWORD}/g" k8s/base/secrets.yml
```

### 2. Update Configuration

Edit `k8s/base/configmap.yml`:
- Change `url` to your domain
- Adjust `maxFileSize` if needed
- Review MISSKEY_RESTRICT settings

### 3. Update Ingress

Edit `k8s/base/ingress.yml`:
- Replace `example.tld` with your domain
- Adjust annotations if using a different ingress class

### 4. Deploy

```bash
# Apply base configuration
kubectl apply -k k8s/base/

# Or apply production overlay
kubectl apply -k k8s/overlays/production/
```

### 5. Verify Deployment

```bash
# Wait for rollout
kubectl rollout status deployment/misskey -n misskey

# Check pods
kubectl get pods -n misskey

# Check logs
kubectl logs -f deployment/misskey -n misskey
```

## Resource Requirements

### Base Setup (Suitable for small instances)

| Component | CPU Request | CPU Limit | Memory Request | Memory Limit |
|-----------|-------------|-----------|----------------|--------------|
| Misskey | 500m | 2000m | 1Gi | 4Gi |
| PostgreSQL | 250m | 1000m | 512Mi | 2Gi |
| Redis | 100m | 500m | 256Mi | 1Gi |

### Production Setup

| Component | CPU Request | CPU Limit | Memory Request | Memory Limit |
|-----------|-------------|-----------|----------------|--------------|
| Misskey | 1000m | 4000m | 2Gi | 8Gi |
| PostgreSQL | 1000m | 4000m | 2Gi | 8Gi |
| Redis | 500m | 1000m | 512Mi | 2Gi |

## Security Features

- **Network Policies**: Default deny-all with explicit allow rules
- **Security Contexts**: Non-root containers with dropped capabilities
- **Secrets**: Database credentials stored in Kubernetes Secrets
- **Resource Limits**: Prevents resource exhaustion
- **Health Checks**: Liveness and readiness probes on all components
- **Read-only Root Filesystem**: Where possible (Redis)

## Storage

### PostgreSQL Data
- Size: 50Gi (adjust as needed)
- AccessMode: ReadWriteOnce
- Backup recommended

### File Uploads
- Size: 100Gi (adjust as needed)
- AccessMode: ReadWriteOnce
- Consider using object storage (S3/MinIO) for production

## Scaling

### Horizontal Scaling
```bash
# Scale Misskey app
kubectl scale deployment misskey --replicas=5 -n misskey
```

### Vertical Scaling
Edit resource requests/limits in the deployment manifests.

## Backup

### PostgreSQL Backup (using kubectl exec)
```bash
kubectl exec -it deployment/misskey-postgres -n misskey -- pg_dump -U misskey misskey > backup.sql
```

### Restore
```bash
kubectl exec -i deployment/misskey-postgres -n misskey -- psql -U misskey misskey < backup.sql
```

## Troubleshooting

### Check Pod Status
```bash
kubectl get pods -n misskey
kubectl describe pod <pod-name> -n misskey
```

### View Logs
```bash
# Misskey logs
kubectl logs -f deployment/misskey -n misskey

# PostgreSQL logs
kubectl logs -f deployment/misskey-postgres -n misskey

# Redis logs
kubectl logs -f deployment/misskey-redis -n misskey
```

### Database Connection Issues
```bash
# Test database connectivity from Misskey pod
kubectl exec -it deployment/misskey -n misskey -- nc -zv misskey-postgres 5432
```

## Updates

### Rolling Update
```bash
# Update image tag in kustomization.yml, then:
kubectl apply -k k8s/base/
```

### Database Migrations
Misskey runs migrations automatically on startup via `pnpm run migrateandstart`.

## Configuration Reference

See `.config/docker_example.yml` for all available configuration options.

## Network Policy

The deployment includes restrictive NetworkPolicies:
- Misskey can only talk to Postgres and Redis
- Postgres only accepts connections from Misskey
- Redis only accepts connections from Misskey
- External access only through Ingress

## Production Considerations

1. **Use external PostgreSQL**: Consider using a managed database service
2. **Use external Redis**: Consider using a managed cache service
3. **Object Storage**: Use S3/MinIO for file uploads instead of local storage
4. **Monitoring**: Add Prometheus/Grafana for metrics
5. **Logging**: Configure centralized logging (ELK/Loki)
6. **Backup**: Automate PostgreSQL backups
7. **High Availability**: Use HA PostgreSQL (Patroni) and Redis Sentinel/Cluster
