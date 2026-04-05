# CryptoX Backend Migration Plan

Current backend mode:

- Active storage: `postgres`
- Legacy fallback: `json`

## Phase 1

- Keep current app running on JSON files
- Add PostgreSQL connection scaffold
- Add SQL schema
- Add infra health visibility

## Phase 2

- Move `users`
- Move `sessions`
- Move `notifications`
- Move `audit_logs`

Status:

- Complete

## Phase 3

- Move `orders`
- Move `wallet_requests`
- Move `transactions`
- Move `offers`

Status:

- Complete

## Phase 4

- Move `kyc_submissions`
- Move `support_tickets`
- Move uploads to object storage

Status:

- `kyc_submissions` complete
- `support_tickets` complete
- object storage still pending

## Current Postgres-backed entities

- `users`
- `sessions`
- `notifications`
- `offers`
- `orders`
- `wallet_requests`
- `transactions`
- `kyc_submissions`
- `support_tickets`
- `audit_logs`

## Switch strategy

1. Provision PostgreSQL
2. Apply `sql/schema.sql`
3. Backfill JSON data into database
4. Set `STORAGE_MODE=postgres`
5. Verify health endpoint
6. Run smoke tests for auth, wallet, orders, KYC, and support
7. Remove JSON file writes after confidence period

## Next infrastructure step

- local upload endpoint now exists for KYC/support image assets
- next: swap local upload storage to cloud object storage
- Deploy backend on a live host
- Point web and mobile apps to deployed API instead of local LAN IP
