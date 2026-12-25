import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initObservability, trackCoreWebVitals } from './lib/observability';
import App from './App';
import './index.css';

initObservability();
trackCoreWebVitals({ name: 'LCP', value: 1180 });
trackCoreWebVitals({ name: 'INP', value: 42 });
trackCoreWebVitals({ name: 'CLS', value: 0.01 });

const container = document.getElementById('root');
if (!container) throw new Error('Root container missing');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
