import React from 'react';
import ReactDOM from 'react-dom/client';
import { LayoutDashboard, PanelRightOpen, Settings, Sparkles } from 'lucide-react';
import { AppProvider, useApp } from '../../src/context/AppContext';
import { LiveCapturePanel } from '../../src/components/LiveCapturePanel';
import { Badge, Button, Card } from '../../src/components/ui';
import '../../src/styles/globals.css';

const PopupApp: React.FC = () => {
  const { activeMeeting, backendOnline } = useApp();

  const openDashboard = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'OPEN_DASHBOARD' });
    } else {
      window.open('/dashboard.html', '_blank');
    }
  };

  const openSidePanel = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'OPEN_SIDE_PANEL' });
    }
  };

  const openOptions = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open('/options.html', '_blank');
    }
  };

  return (
    <div className="p-3.5 space-y-3 bg-[var(--bg-canvas)] min-h-[420px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-xs">
            SR
          </div>
          <div>
            <h1 className="text-sm font-bold text-navy-900 dark:text-slate-100 leading-none">
              SmartRecap
            </h1>
            <span className="text-[10px] text-slate-500">AI Meeting Intelligence</span>
          </div>
        </div>
        <Badge variant={backendOnline ? 'success' : 'warning'}>
          {backendOnline ? 'API Ready' : 'Demo Mode'}
        </Badge>
      </div>

      <LiveCapturePanel compact />

      {activeMeeting && (
        <Card className="p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-brand-500" />
              Latest Meeting
            </span>
            {activeMeeting.isDemo && <Badge variant="demo">DEMO</Badge>}
          </div>
          <p className="text-xs font-semibold text-navy-900 dark:text-slate-100 truncate">
            {activeMeeting.title}
          </p>
          <p className="text-[11px] text-slate-500">
            {activeMeeting.transcript.length} segments · {activeMeeting.notes?.actionItems.length ?? 0}{' '}
            action items
          </p>
        </Card>
      )}

      <div className="grid grid-cols-3 gap-2 pt-1">
        <Button size="sm" variant="secondary" onClick={openSidePanel}>
          <PanelRightOpen className="w-3.5 h-3.5" />
          Side Panel
        </Button>
        <Button size="sm" onClick={openDashboard}>
          <LayoutDashboard className="w-3.5 h-3.5" />
          Dashboard
        </Button>
        <Button size="sm" variant="ghost" onClick={openOptions}>
          <Settings className="w-3.5 h-3.5" />
          Settings
        </Button>
      </div>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProvider>
      <PopupApp />
    </AppProvider>
  </React.StrictMode>
);
