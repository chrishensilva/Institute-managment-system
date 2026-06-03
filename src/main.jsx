/**
 * React Entry Point
 * 
 * Mounts the root App component into the DOM.
 * Imports bundled Inter font and Tailwind CSS for offline support.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';

// Inter font — self-hosted via @fontsource (no CDN needed)
import '@fontsource/inter/300.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';

// Tailwind CSS + custom styles (replaces CDN)
import './index.css';

import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
