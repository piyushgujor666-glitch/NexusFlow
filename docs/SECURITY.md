# API security baseline

NexusFlow applies a small set of baseline protections at the Express API boundary.

## Implemented

- `X-Content-Type-Options: nosniff` prevents MIME sniffing.
- `X-Frame-Options: DENY` and a restrictive API Content Security Policy prevent framing and disable browser resource loading from API responses.
- `Referrer-Policy: strict-origin-when-cross-origin` and a restrictive `Permissions-Policy` reduce unnecessary browser information exposure and disable camera, microphone, and geolocation access.
- API responses use `Cache-Control: no-store`.
- The JSON write endpoints `POST /api/flow`, `POST /api/telemetry`, and `POST /api/telemetry/batch` require `Content-Type: application/json`. Missing or unsupported media types receive HTTP 415.
- The middleware runs before CORS and JSON body parsing so its response headers also apply when later body parsing fails.

## Important limitations

This is not a complete application security system:

- The API does not gain authentication or per-user authorization from these headers.
- CORS is a browser policy, not an authentication mechanism.
- No distributed rate limiter is included. A process-local counter would not reliably protect a multi-instance/serverless deployment.
- Keep `MONGO_URI` and other credentials in private deployment environment variables.
- Review allowed origins, access control, request size limits, dependency updates, logging, and abuse controls before exposing the service publicly.
- Run integration tests and a production security review against the actual Vercel deployment.

The bodyless `POST /api/simulation/start` and `POST /api/simulation/stop` controls are intentionally not subject to the JSON content-type requirement.
