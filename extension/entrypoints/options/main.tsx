import React from 'react';
import ReactDOM from 'react-dom/client';
import { AppProvider } from '../../src/context/AppContext';
import { SettingsViews } from '../../src/components/SettingsViews';
import '../../src/styles/globals.css';

const OptionsApp: React.FC = () => (
  <div className="min-h-screen bg-[var(--bg-canvas)] py-8 px-4">
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-sm">
          SR
        </div>
        <div>
          <h1 className="text-lg font-bold text-navy-900 dark:text-slate-100">
            SmartRecap Settings & Privacy
          </h1>
          <p className="text-xs text-slate-500">
            Configure languages, AI providers, backend connection, and local data retention.
          </p>
        </div>
      </div>
      <SettingsViews />
    </div>
  </div>
);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProvider>
      <OptionsApp />
    </AppProvider>
  </React.StrictMode>
);
