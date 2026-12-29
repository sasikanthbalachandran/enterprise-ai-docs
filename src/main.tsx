import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './workspace.css';
import './documentation.css';
import './typography.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
