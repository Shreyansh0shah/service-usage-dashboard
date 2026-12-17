# Service usage

From this folder with Node.js 22.12+ and npm, run

    npm ci && npm start

Open http://127.0.0.1:3000. Express serves the Vite-built React app and cleaned JSON at GET /api/usage. Try /api/usage?service=search (case insensitive). The dashboard filters the downloaded snapshot locally. Run both tests with `npm test`.

## October 2026 cleanup

- Sort by date and remove the exact Oct 12 payments-api duplicate.
- Lowercase service names. Keep both distinct Oct 19 payments-api readings. Web-gateway has no row that day, so check attribution before relying on per-service totals.
- Assume the Oct 9 search cost has a reversed sign and use $130.28.
- Preserve two null p95 readings as unknown. Mean p95 averages reported values only, and does not estimate a pooled percentile.

Error rate is total errors divided by total requests. The search alert always compares the final seven days with the preceding seven days, regardless of filter.
