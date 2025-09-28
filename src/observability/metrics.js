import promClient from "prom-client"
import expressPromBundle from 'express-prom-bundle';


// Initialize metrics
export const metricsMiddleware = expressPromBundle({
  includeMethod: true,
  includePath: true,
  customLabels: { project_name: 'Findchow_API' },
  promClient: {
    collectDefaultMetrics: {
      timeout: 1000,
    }
  }
});

// Custom metrics
// promClient.collectDefaultMetrics();

// Reuse or create histogram safely
let httpRequestDurationHistogram;
try {
  httpRequestDurationHistogram = promClient.register.getSingleMetric('http_request_duration_seconds');
} catch (err) {
  httpRequestDurationHistogram = new promClient.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.1, 0.5, 1, 1.5, 2, 5]
  });
}



// // src/observability/metrics.js
// import client from 'prom-client';

// client.collectDefaultMetrics();

// const httpRequestCounter = new client.Counter({
//   name: 'http_requests_total',
//   help: 'Total HTTP requests',
//   labelNames: ['method', 'route', 'status']
// });

// export function observeRequest(req, res, next) {
//   res.on('finish', () => {
//     httpRequestCounter.inc({
//       method: req.method,
//       route: req.route && req.route.path || req.originalUrl,
//       status: res.statusCode
//     });
//   });
//   next();
// }

// export const metricsRegistry = client.register;