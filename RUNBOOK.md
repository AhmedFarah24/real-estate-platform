# Production Operations Runbook

**Project:** Real Estate Platform
**Author:** Ahmed Farah

## 1. Service Endpoints

- Frontend: http://localhost
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/health

Live staging URL pending deployment.

## 2. Standard Deployment

```bash
git switch main
git pull --ff-only origin main
docker compose -f docker-compose.prod.yml up --build -d
docker compose -f docker-compose.prod.yml ps
curl http://localhost:5000/health
```

Confirm that the application is running and the database is connected.

## 3. Manual MLS Data Sync

```bash
docker exec real_estate_api_prod printenv ADMIN_API_KEY |
sed 's/^/x-admin-api-key: /' |
curl -fsS -X POST http://localhost:5000/api/admin/trigger-sync -H @-
```

Check the API logs for sync results.

```bash
docker compose -f docker-compose.prod.yml logs --tail=50 api
```

## 4. Database Backup

```bash
mkdir -p "$HOME/real-estate-backups"
backup="$HOME/real-estate-backups/backup_$(date +%F_%H%M%S).sql"
docker exec real_estate_postgres_prod sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > "$backup"
ls -lh "$backup"
```

## 5. Database Recovery

Restore the selected backup into a separate database.
Set the backup variable to the SQL backup path before restoring.

```bash
recovery="recovery_$(date +%s)"
docker exec real_estate_postgres_prod sh -c 'createdb -U "$POSTGRES_USER" "$1"' sh "$recovery" &&
docker exec -i real_estate_postgres_prod sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$1"' sh "$recovery" < "$backup" &&
docker exec real_estate_postgres_prod sh -c 'psql -U "$POSTGRES_USER" -d "$1" -c "SELECT COUNT(*) FROM properties;"' sh "$recovery"
```

Verify restored records before switching databases.

### Recovery Test Results

- Date: December 20, 2026
- Backup size: 3.7 KB
- Properties restored: 3
- Recovery test: Passed

## 6. Emergency Rollback

Find the last working commit.

```bash
git log -n 5 --oneline
```

Replace GOOD_COMMIT_HASH with the working commit ID.

```bash
git switch --detach GOOD_COMMIT_HASH
docker compose -f docker-compose.prod.yml up --build -d
curl http://localhost:5000/health
```

Verify database compatibility and confirm listings load correctly.

## 7. Automated Testing

```bash
npm --prefix client run lint
npm --prefix client run build
npm --prefix client run test:a11y
```

## 8. Security Verification

```bash
docker exec real_estate_api_prod whoami
```

Expected result: node

Keep production passwords and API keys outside GitHub.
