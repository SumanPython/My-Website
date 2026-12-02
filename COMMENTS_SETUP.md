# OnlineToolCollection Comments Setup

## Feature behavior
- Comments are added at the bottom of utility pages under `Tools/` (sample-files pages are excluded).
- Visitor name is optional; comment length is 3–1,500 characters.
- Links and common promotional spam phrases are rejected.
- A hidden honeypot field is used.
- Submission rate limit: up to 5 submissions per IP per hour (in-memory; resets when the server restarts).
- Every comment is pending moderation by default. Only approved comments appear publicly.
- Moderation uses HTTP Basic Authentication and a separate admin page.
- Comment data is stored in `data/comments.json` and should be backed up.
- Cloudflare Turnstile is optional in this build. If configured, server-side verification is required.

## Environment variables
Configure these in your host or deployment environment. Do not commit actual secrets:
- `COMMENTS_ADMIN_USER`
- `COMMENTS_ADMIN_PASSWORD` (use a long, unique password)
- `COMMENTS_IP_SALT` (random salt for hashed IP values)
- `TURNSTILE_SITE_KEY` (public key)
- `TURNSTILE_SECRET_KEY` (private key)


## Moderation
Open `/comments-admin` after the server starts. Your browser will prompt for the configured Basic Auth credentials. Approve legitimate submissions or delete unwanted ones. Use HTTPS in production; Basic Auth is not secure over plain HTTP.


## Local run
From the project root:

```bash
npm install
node server.js
```


## Storage and deployment
- Persist the `data/` directory on EC2 or mount it as a persistent Docker volume so comments survive container rebuilds/replacements.
- Back up `data/comments.json` regularly.
- This JSON-file store is suitable only for a small, single-server launch. For multiple replicas or higher traffic, use a database.
- Configure Cloudflare Turnstile before public launch for stronger bot protection. If it is not configured, submissions can still be received, but they remain pending moderation.
- If deployed behind a reverse proxy, review IP forwarding configuration before relying on per-IP rate limiting.

## Testing caveat
The integration is statically/syntax checked, but full live browser and server-route testing is still required before production deployment. Test comment submission, approval, deletion, rejected spam, rate limits, Turnstile (when configured), and persistence across container restart.
