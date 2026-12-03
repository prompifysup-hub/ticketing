// Lets the Prompify builder show a picture of this app in the project list; inert elsewhere.
import './prompify-preview';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './theme.css';
import './index.css';
import { APP } from '@/config/app';

// Browser tab: the business's app name and description (placeholders in src/config/app.ts).
document.title = APP.name;
document.querySelector('meta[name="description"]')?.setAttribute('content', APP.description);

const root = document.getElementById('root');

if (root) {
  createRoot(root).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
}