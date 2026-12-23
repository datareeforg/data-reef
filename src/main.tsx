import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { loadTailwindStyles } from './tailwindStyles.ts';
import { startReefLoader, stopReefLoader } from './loader/reefLoader.ts';
import { initChartTheme } from './lib/chartTheme.ts';
// Compile src/index.css with the in-browser Tailwind engine (no build step)
loadTailwindStyles();
// One chart theme for Recharts and Chart.js, following the light/dark toggle
initChartTheme();

// Start the logo shuffle loader immediately
startReefLoader();

// Render the app immediately without artificial delay
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');

const root = createRoot(rootElement);

root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Hide the loader once the app has painted; it waits for the mark shuffle to settle
requestAnimationFrame(() => stopReefLoader());
