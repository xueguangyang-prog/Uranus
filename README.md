# Uranus — Global LBS Lead Intelligence

Cloudflare Workers application for manually initiated global map-based lead discovery.

## Foundation release
- GitHub repository: https://github.com/xueguangyang-prog/Uranus
- Cloudflare Worker: `uranus`
- D1 database: `uranus-db` (APAC primary, automatic read replication)
- Right-side navigation: Overview, Search Tasks, Leads, Settings
- Settings supports write-only encrypted storage for the Google Maps API key.
- Manual Google Places Text Search (New) API is implemented; each `/run` call processes one page only.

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
- `GET /api/tasks` list task metadata and progress
- `POST /api/tasks` create a manual search task (`textQuery`, optional `regionLabel`, `regionCode`, `languageCode`, `resultLimit`)
- `POST /api/tasks/{taskId}/run` manually process exactly one page and checkpoint pagination

## Search execution and data handling
- Text Search (New) requests use the field mask `places.id,nextPageToken` only; no names, addresses, ratings, phone numbers or coordinates are persisted.
- Only Place IDs are stored in `places_index` and `search_results`; Google permits indefinite storage of Place IDs.
- Page tokens are stored temporarily for up to one hour to support manual continuation.
- Each run call processes one page (up to 20 IDs); result limits are 1–60 per task.
- A hard-coded safety ceiling of 100 Places requests per UTC day is enforced by D1. This is an application guard, not a replacement for Google Cloud quota limits.
- Tasks are created but never executed automatically. A separate authenticated POST is required for every page.
- Search results are not converted into permanent CRM records. Fetch fresh place details on demand and keep independently sourced or consent-based lead data separate.

## Current implementation boundaries
- Search Tasks and Leads remain intentionally minimal UI placeholders; the API is available for integration.
- On-demand Place Details, CRM workflows, and a queue worker are not yet implemented.
- Restrict the Google API key to Places API (New), set a Google Cloud daily quota, and configure billing alerts. Billing alerts alone do not cap spend.


### API examples

Create a task (authenticated):

```bash
curl -X POST "https://uranus.xueguang-yang.workers.dev/api/tasks" \
  -H "Authorization: Bearer $URANUS_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"textQuery":"BMW wheel shops","regionLabel":"Taipei, Taiwan","regionCode":"TW","languageCode":"en","resultLimit":60}'
```

Run exactly one page (repeat manually while `hasNextPage` is true):

```bash
curl -X POST "https://uranus.xueguang-yang.workers.dev/api/tasks/TASK_ID/run" \
  -H "Authorization: Bearer $URANUS_ADMIN_TOKEN"
```

List tasks:

```bash
curl "https://uranus.xueguang-yang.workers.dev/api/tasks" \
  -H "Authorization: Bearer $URANUS_ADMIN_TOKEN"
```

`regionLabel` is appended to the text query to describe the target market; `regionCode` is Google's response-region parameter, not a strict geographic boundary. Each continuation call reuses the original query parameters and advances one page.
