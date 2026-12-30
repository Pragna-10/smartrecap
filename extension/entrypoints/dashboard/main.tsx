import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import {
  Cpu,
  FileText,
  FolderOpen,
  Globe,
  LayoutDashboard,
  Mic,
  Moon,
  ScrollText,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Users,
  Clock,
} from 'lucide-react';
import { getLanguageLabel } from '../../../shared/languages';
import type { MeetingRecord } from '../../../shared/types';
import { AppProvider, useApp } from '../../src/context/AppContext';
import { LiveCapturePanel } from '../../src/components/LiveCapturePanel';
import { MeetingHistory } from '../../src/components/MeetingHistory';
import { NotesView } from '../../src/components/NotesView';
import { OnboardingView } from '../../src/components/OnboardingView';
import { SettingsViews } from '../../src/components/SettingsViews';
import { TranscriptViewer } from '../../src/components/TranscriptViewer';
import { TranscriptAnalysisCard } from '../../src/components/TranscriptAnalysisCard';
import { TranslationWorkspace } from '../../src/components/TranslationWorkspace';
import { Badge, Button, Card, EmptyState, Skeleton } from '../../src/components/ui';
import '../../src/styles/globals.css';

type NavScreen =
  | 'onboarding'
  | 'dashboard'
  | 'capture'
  | 'transcript'
  | 'notes'
  | 'translation'
  | 'history'
  | 'detail'
  | 'settings'
  | 'providers'
  | 'privacy';

const DashboardApp: React.FC = () => {
  const {
    settings,
    updateSettings,
    meetings,
    activeMeeting,
    setActiveMeeting,
    saveAndRefreshMeeting,
    backendOnline,
    loading,
  } = useApp();

  const [screen, setScreen] = useState<NavScreen>(
    settings.onboardingCompleted ? 'dashboard' : 'onboarding'
  );
  const [detailTab, setDetailTab] = useState<'notes' | 'transcript' | 'translation'>('notes');

  if (loading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-3 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (screen === 'onboarding' && !settings.onboardingCompleted) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)]">
        <OnboardingView onComplete={() => setScreen('dashboard')} />
      </div>
    );
  }

  const handleOpenMeeting = (m: MeetingRecord) => {
    setActiveMeeting(m);
    setScreen('detail');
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
      s.id === segmentId && s.originalText ? { ...s, text: s.originalText, isEdited: false } : s
    );
    await saveAndRefreshMeeting({ ...activeMeeting, transcript: updated });
  };

  const navItems: Array<{ id: NavScreen; label: string; icon: React.ReactNode; group: 'workspace' | 'system' }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, group: 'workspace' },
    { id: 'capture', label: 'Live Capture', icon: <Mic className="w-4 h-4" />, group: 'workspace' },
    { id: 'transcript', label: 'Live Transcript', icon: <ScrollText className="w-4 h-4" />, group: 'workspace' },
    { id: 'notes', label: 'Meeting Notes', icon: <FileText className="w-4 h-4" />, group: 'workspace' },
    { id: 'translation', label: 'Translations', icon: <Globe className="w-4 h-4" />, group: 'workspace' },
    { id: 'history', label: 'Meeting History', icon: <FolderOpen className="w-4 h-4" />, group: 'workspace' },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" />, group: 'system' },
    { id: 'providers', label: 'AI Providers', icon: <Cpu className="w-4 h-4" />, group: 'system' },
    { id: 'privacy', label: 'Privacy & Data', icon: <Shield className="w-4 h-4" />, group: 'system' },
  ];

  const totalActions = meetings.reduce(
    (sum, m) => sum + (m.notes?.actionItems.filter((a) => !a.completed).length ?? 0),
    0
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)]">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 flex flex-col justify-between p-3.5">
        <div className="space-y-5">
          <div className="flex items-center justify-between px-1.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-xs">
                SR
              </div>
              <div>
                <div className="text-sm font-bold text-navy-900 dark:text-slate-100 leading-none">
                  SmartRecap
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">Meeting Intelligence</div>
              </div>
            </div>
            <button
              onClick={() =>
                updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
              }
              className="p-1.5 rounded-lg text-slate-400 hover:text-navy-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-navy-800"
              title="Toggle theme"
            >
              {settings.theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>

          <nav className="space-y-1">
            <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Workspace
            </div>
            {navItems
              .filter((i) => i.group === 'workspace')
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => setScreen(item.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                    screen === item.id
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-indigo-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}

            <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 pt-4 mb-1">
              Configuration
            </div>
            {navItems
              .filter((i) => i.group === 'system')
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => setScreen(item.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                    screen === item.id
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-indigo-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="px-2 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Backend API</span>
            <Badge variant={backendOnline ? 'success' : 'warning'}>
              {backendOnline ? 'Online' : 'Offline'}
            </Badge>
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="w-full justify-start text-xs"
            onClick={() => setScreen('onboarding')}
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            View Onboarding
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-6">
          {activeMeeting?.isDemo && settings.showDemoBanner && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-violet-200 dark:border-violet-800/60 bg-violet-50/70 dark:bg-violet-950/30 px-4 py-2.5 text-xs text-violet-900 dark:text-violet-200">
              <span>
                <strong>Demo Mode Active:</strong> Currently viewing sample meeting{' '}
                <em>&ldquo;{activeMeeting.title}&rdquo;</em>. You can explore every feature or start
                a live capture anytime.
              </span>
              <Button size="sm" variant="secondary" onClick={() => setScreen('capture')}>
                Start Real Capture
              </Button>
            </div>
          )}

          {screen === 'onboarding' && (
            <OnboardingView onComplete={() => setScreen('dashboard')} />
          )}

          {/* Screen 3: Main Dashboard */}
          {screen === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-navy-900 dark:text-slate-100">
                    Meeting Intelligence Dashboard
                  </h1>
                  <p className="text-xs text-slate-500">
                    Capture conversations, generate structured notes, and translate across 12+
                    languages.
                  </p>
                </div>
                <Button onClick={() => setScreen('capture')}>
                  <Mic className="w-4 h-4" />
                  New Meeting Capture
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="p-4">
                  <div className="text-xs text-slate-500">Stored Meetings</div>
                  <div className="text-2xl font-bold text-navy-900 dark:text-slate-100 mt-1">
                    {meetings.length}
                  </div>
                </Card>
                <Card className="p-4">
                  <div className="text-xs text-slate-500">Open Action Items</div>
                  <div className="text-2xl font-bold text-brand-600 mt-1">{totalActions}</div>
                </Card>
                <Card className="p-4">
                  <div className="text-xs text-slate-500">Active Translation Languages</div>
                  <div className="text-2xl font-bold text-navy-900 dark:text-slate-100 mt-1">
                    {settings.defaultTranslationLanguages.length} / 3
                  </div>
                </Card>
              </div>

              {activeMeeting && (
                <Card className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-navy-900 dark:text-slate-100">
                          {activeMeeting.title}
                        </h2>
                        {activeMeeting.isDemo && <Badge variant="demo">DEMO</Badge>}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {Math.floor(activeMeeting.durationSec / 60)}m{' '}
                          {activeMeeting.durationSec % 60}s
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {activeMeeting.participants.length > 0
                            ? activeMeeting.participants.join(', ')
                            : 'Participants: Not specified'}
                        </span>
                        <span>Original: {getLanguageLabel(activeMeeting.originalLanguage)}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => setScreen('notes')}>
                        Open Notes
                      </Button>
                      <Button size="sm" onClick={() => setScreen('translation')}>
                        Open Translations
                      </Button>
                    </div>
                  </div>
                  {activeMeeting.notes && (
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-navy-950 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      {activeMeeting.notes.executiveSummary}
                    </p>
                  )}
                </Card>
              )}

              <div>
                <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100 mb-3">
                  Recent Meetings
                </h3>
                <MeetingHistory onOpenMeeting={handleOpenMeeting} />
              </div>
            </div>
          )}

          {/* Screen 4: Live Meeting Capture */}
          {screen === 'capture' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-navy-900 dark:text-slate-100">
                Live Meeting Capture
              </h1>
              <LiveCapturePanel onMeetingCompleted={() => setScreen('detail')} />
            </div>
          )}

          {/* Screen 5: Live Transcript */}
          {screen === 'transcript' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-navy-900 dark:text-slate-100">
                Transcript Viewer
              </h1>
              {activeMeeting ? (
                <TranscriptViewer
                  meeting={activeMeeting}
                  visibleTranslationLanguages={activeMeeting.selectedTranslationLanguages}
                  onUpdateSegment={handleUpdateSegment}
                  onRestoreSegment={handleRestoreSegment}
                />
              ) : (
                <EmptyState
                  title="No meeting selected"
                  description="Select a meeting from History or start a new capture."
                />
              )}
            </div>
          )}

          {/* Screen 6: Meeting Notes */}
          {screen === 'notes' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-navy-900 dark:text-slate-100">
                Structured Meeting Notes
              </h1>
              {activeMeeting ? (
                <NotesView meeting={activeMeeting} />
              ) : (
                <EmptyState
                  title="No meeting selected"
                  description="Select a meeting from History or start a new capture."
                />
              )}
            </div>
          )}

          {/* Screen 7: Translation Workspace */}
          {screen === 'translation' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-navy-900 dark:text-slate-100">
                Multilingual Translation Workspace
              </h1>
              {activeMeeting ? (
                <TranslationWorkspace meeting={activeMeeting} />
              ) : (
                <EmptyState
                  title="No meeting selected"
                  description="Select a meeting from History or start a new capture."
                />
              )}
            </div>
          )}

          {/* Screen 8: Meeting History */}
          {screen === 'history' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-navy-900 dark:text-slate-100">
                Meeting History Library
              </h1>
              <MeetingHistory onOpenMeeting={handleOpenMeeting} />
            </div>
          )}

          {/* Screen 9: Meeting Detail */}
          {screen === 'detail' && activeMeeting && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold text-navy-900 dark:text-slate-100">
                      {activeMeeting.title}
                    </h1>
                    {activeMeeting.isDemo && <Badge variant="demo">DEMO</Badge>}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {new Date(activeMeeting.createdAt).toLocaleString()} ·{' '}
                    {Math.floor(activeMeeting.durationSec / 60)}m {activeMeeting.durationSec % 60}s
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    variant={detailTab === 'notes' ? 'primary' : 'secondary'}
                    onClick={() => setDetailTab('notes')}
                  >
                    Notes
                  </Button>
                  <Button
                    size="sm"
                    variant={detailTab === 'transcript' ? 'primary' : 'secondary'}
                    onClick={() => setDetailTab('transcript')}
                  >
                    Transcript
                  </Button>
                  <Button
                    size="sm"
                    variant={detailTab === 'translation' ? 'primary' : 'secondary'}
                    onClick={() => setDetailTab('translation')}
                  >
                    Translations
                  </Button>
                </div>
              </div>

              {detailTab === 'notes' && (
                <div className="space-y-4">
                  <TranscriptAnalysisCard meeting={activeMeeting} />
                  <NotesView meeting={activeMeeting} />
                </div>
              )}
              {detailTab === 'transcript' && (
                <TranscriptViewer
                  meeting={activeMeeting}
                  visibleTranslationLanguages={activeMeeting.selectedTranslationLanguages}
                  onUpdateSegment={handleUpdateSegment}
                  onRestoreSegment={handleRestoreSegment}
                />
              )}
              {detailTab === 'translation' && <TranslationWorkspace meeting={activeMeeting} />}
            </div>
          )}

          {/* Screens 10, 11, 12: Settings, AI Provider Config, Privacy & Data */}
          {(screen === 'settings' || screen === 'providers' || screen === 'privacy') && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-navy-900 dark:text-slate-100">
                {screen === 'settings'
                  ? 'Settings'
                  : screen === 'providers'
                  ? 'AI Provider Configuration'
                  : 'Privacy & Data Management'}
              </h1>
              <SettingsViews
                key={screen}
                initialTab={
                  screen === 'providers'
                    ? 'providers'
                    : screen === 'privacy'
                    ? 'privacy'
                    : 'general'
                }
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProvider>
      <DashboardApp />
    </AppProvider>
  </React.StrictMode>
);
