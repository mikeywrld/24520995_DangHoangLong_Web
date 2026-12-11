import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// React 19 Modern Hydration Root (replaces removed ReactDOM.render)
const container = document.getElementById('root');
if (!container) {
  throw new Error('Fatal: Root container #root is missing in index.html');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
