import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { SupabaseProvider } from './contexts/SupabaseContext';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <SupabaseProvider>
      <App />
    </SupabaseProvider>
  </React.StrictMode>
);