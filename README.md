# Uranus — Global LBS Lead Intelligence

Cloudflare Workers application for manually initiated global map-based lead discovery.

## Foundation release
- GitHub repository: https://github.com/xueguangyang-prog/Uranus
- Cloudflare Worker: `uranus`
- D1 database: `uranus-db` (APAC primary, automatic read replication)
- Right-side navigation: Overview, Search Tasks, Leads, Settings
- Settings supports write-only encrypted storage for the Google Maps API key.
- Search execution is not activated in this foundation release.

## Required Worker secrets
Set these in Cloudflare Dashboard → Workers & Pages → uranus → Settings → Variables and Secrets:
- `ADMIN_TOKEN`: administrator authentication token
- `CONFIG_ENCRYPTION_KEY`: base64-encoded 32-byte AES-GCM encryption key

Do not commit either secret to GitHub.

## Security
- Google Maps API key is encrypted with AES-GCM before storage in D1.
- Raw credentials are never returned to the browser.
- Restrict Google API keys to Places API (New), configure quotas and billing alerts.
- Keep Places identifiers/task metadata separate from independently sourced or consent-based customer records. Follow Google Maps Platform storage and attribution terms.

## Bindings
- `DB`: D1 database binding (`uranus-db`)
- `ADMIN_TOKEN`: secret text
- `CONFIG_ENCRYPTION_KEY`: secret text

## Endpoints
- `GET /` application shell
- `GET /api/health` health check
- `GET /api/settings` authenticated credential status
- `PUT /api/settings/google-maps-api-key` save encrypted key
- `DELETE /api/settings/google-maps-api-key` remove key

## Next stages
1. Google Places Text Search integration and quota guard.
2. Manual task queue, pagination, checkpoints and retry logic.
3. Compliant Places ID indexing and on-demand detail lookup.
4. CRM workflows for business and consent-based consumer leads.
