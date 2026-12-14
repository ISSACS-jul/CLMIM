import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './index.css';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';

const raiz = document.getElementById('root');

if (raiz) {
  createRoot(raiz).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
}
