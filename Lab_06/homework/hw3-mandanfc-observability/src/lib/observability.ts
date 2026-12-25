import * as Sentry from '@sentry/react';

export interface CoreWebVitalMetric {
  name: 'LCP' | 'INP' | 'CLS';
  value: number;
}

export function initObservability(): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
  if (!dsn || dsn.includes('examplePublicKey')) {
    return;
  }

  Sentry.init({
    dsn,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 1.0,
    tracePropagationTargets: ['localhost', /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/],
  });
}

export function trackCoreWebVitals(metric: CoreWebVitalMetric): void {
  const unit = metric.name === 'CLS' ? 'none' : 'millisecond';
  Sentry.setMeasurement(metric.name, metric.value, unit);
}
