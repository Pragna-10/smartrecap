import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { FileText, Languages, Mic, ExternalLink } from 'lucide-react';
import { AppProvider, useApp } from '../../src/context/AppContext';
import { LiveCapturePanel } from '../../src/components/LiveCapturePanel';
import { TranscriptViewer } from '../../src/components/TranscriptViewer';
import { NotesView } from '../../src/components/NotesView';
import { Badge, Button } from '../../src/components/ui';
import '../../src/styles/globals.css';

const SidePanelApp: React.FC = () => {
  const { activeMeeting, saveAndRefreshMeeting, settings } = useApp();
  const [tab, setTab] = useState<'capture' | 'transcript' | 'notes'>('transcript');

  const openDashboard = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'OPEN_DASHBOARD' });
    } else {
      window.open('/dashboard.html', '_blank');
    }
  };

  const handleUpdateSegment = async (segmentId: string, newText: string) => {
    if (!activeMeeting) return;
    const updated = activeMeeting.transcript.map((s) =>
      s.id === segmentId
        ? { ...s, originalText: s.originalText ?? s.text, text: newText, isEdited: true }
        : s
    );
    await saveAndRefreshMeeting({ ...activeMeeting, transcript: updated });
  };

  const handleRestoreSegment = async (segmentId: string) => {
    if (!activeMeeting) return;
    const updated = activeMeeting.transcript.map((s) =>
      s.id === segmentId && s.originalText
        ? { ...s, text: s.originalText, isEdited: false }
        : s
    );
    await saveAndRefreshMeeting({ ...activeMeeting, transcript: updated });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex flex-col">
      <header className="sticky top-0 z-20 bg-white/95 dark:bg-navy-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-3.5 py-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-brand-600 text-white flex items-center justify-center text-[11px] font-bold">
              SR
            </div>
            <span className="text-xs font-bold text-navy-900 dark:text-slate-100">
              SmartRecap Panel
            </span>
            {activeMeeting?.isDemo && <Badge variant="demo">DEMO</Badge>}
          </div>
          <Button size="sm" variant="ghost" onClick={openDashboard}>
            <ExternalLink className="w-3.5 h-3.5" />
            Full App
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-1">
          <Button
            size="sm"
            variant={tab === 'capture' ? 'primary' : 'ghost'}
            onClick={() => setTab('capture')}
          >
            <Mic className="w-3 h-3" />
            Capture
          </Button>
          <Button
            size="sm"
            variant={tab === 'transcript' ? 'primary' : 'ghost'}
            onClick={() => setTab('transcript')}
          >
            <Languages className="w-3 h-3" />
            Captions
          </Button>
          <Button
            size="sm"
            variant={tab === 'notes' ? 'primary' : 'ghost'}
            onClick={() => setTab('notes')}
          >
            <FileText className="w-3 h-3" />
            Notes
          </Button>
        </div>
      </header>

      <main className="p-3.5 flex-1 space-y-3">
        {tab === 'capture' && (
          <LiveCapturePanel onMeetingCompleted={() => setTab('transcript')} />
        )}

        {tab === 'transcript' && activeMeeting && (
          <TranscriptViewer
            meeting={activeMeeting}
            visibleTranslationLanguages={
              activeMeeting.selectedTranslationLanguages.length > 0
                ? activeMeeting.selectedTranslationLanguages
                : settings.defaultTranslationLanguages
            }
            onUpdateSegment={handleUpdateSegment}
            onRestoreSegment={handleRestoreSegment}
          />
        )}

        {tab === 'notes' && activeMeeting && <NotesView meeting={activeMeeting} />}
      </main>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProvider>
      <SidePanelApp />
    </AppProvider>
  </React.StrictMode>
);
