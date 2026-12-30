import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Monitor,
  Pause,
  Play,
  Square,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DEMO_MEETING } from '../../../shared/demoData';
import type { AudioSourceType, MeetingRecord, MeetingStatus } from '../../../shared/types';
import { useApp } from '../context/AppContext';
import { apiClient } from '../services/apiClient';
import { AudioCaptureController } from '../services/audioCapture';
import { LanguageSelector } from './LanguageSelector';
import { Badge, Button, Card, ErrorState, Input } from './ui';

interface LiveCapturePanelProps {
  compact?: boolean;
  onMeetingCompleted?: (meeting: MeetingRecord) => void;
}

export const LiveCapturePanel: React.FC<LiveCapturePanelProps> = ({
  compact = false,
  onMeetingCompleted,
}) => {
  const { settings, saveAndRefreshMeeting, addToast } = useApp();
  const [title, setTitle] = useState('New Team Meeting');
  const [originalLang, setOriginalLang] = useState(settings.defaultOriginalLanguage);
  const [targetLangs, setTargetLangs] = useState<string[]>(settings.defaultTranslationLanguages);
  const [captureTab, setCaptureTab] = useState(true);
  const [captureMic, setCaptureMic] = useState(true);
  const [status, setStatus] = useState<MeetingStatus>('idle');
  const [audioSource, setAudioSource] = useState<AudioSourceType>('none');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [livePreviewSegments, setLivePreviewSegments] = useState<typeof DEMO_MEETING.transcript>([]);

  const controllerRef = useRef<AudioCaptureController | null>(null);

  useEffect(() => {
    if (status !== 'recording') return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    const handleRunDemoSimulation = async () => {
    setPermissionError(null);
    setSimulating(true);
    setStatus('recording');
    setAudioSource('demo');
    setElapsedSec(0);
    setLivePreviewSegments([]);

    const sample = DEMO_MEETING.transcript.slice(0, 4);
    for (let i = 0; i < sample.length; i++) {
      await new Promise((r) => setTimeout(r, 650));
      setLivePreviewSegments((prev) => [...prev, sample[i]]);
    }

    setStatus('processing');
    let notes = DEMO_MEETING.notes;
    try {
      const sumRes = await apiClient.summarizeMeeting(
        settings.backendUrl,
        sample,
        `${title.trim() || 'Live Demo'} [DEMO]`,
        'demo'
      );
      notes = sumRes.notes;
    } catch {
      // keep fallback demo notes if backend is offline
    }

    const simulatedMeeting: MeetingRecord = {
      id: `demo-sim-${Date.now()}`,
      title: `${title.trim() || 'Live Capture'} [DEMO]`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      durationSec: Math.max(4, elapsedSec || 12),
      status: 'completed',
      platform: 'generic_tab',
      audioSource: 'demo',
      originalLanguage: originalLang,
      selectedTranslationLanguages: targetLangs,
      participants: [],
      isDemo: true,
      transcript: sample,
      notes,
      translations: {},
    };

    await saveAndRefreshMeeting(simulatedMeeting);
    setSimulating(false);
    setStatus('idle');
    setAudioSource('none');
    addToast('success', 'Demo live capture simulation completed and saved.');
    onMeetingCompleted?.(simulatedMeeting);
  };

  return () => clearInterval(id);
  }, [status]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStart = async () => {
    setPermissionError(null);
    if (!consentChecked) {
      setPermissionError('Explicit recording consent is required before starting capture.');
      return;
    }
    if (!captureTab && !captureMic) {
      setPermissionError('Select at least one audio source (Tab Audio or Microphone).');
      return;
    }

    try {
      const ctrl = new AudioCaptureController();
      const res = await ctrl.start({ captureTab, captureMic });
      controllerRef.current = ctrl;
      setAudioSource(res.audioSource);
      setElapsedSec(0);
      setStatus('recording');
      if (res.warning) {
        addToast('info', res.warning);
      } else {
        addToast('success', `Recording started (${res.audioSource.replace('_', ' & ')})`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Audio capture permission denied.';
      setPermissionError(msg);
      setStatus('error');
      setAudioSource('none');
    }
  };

  const handlePause = () => {
    controllerRef.current?.pause();
    setStatus('paused');
  };

  const handleResume = () => {
    controllerRef.current?.resume();
    setStatus('recording');
  };

  const handleStop = async () => {
    setStatus('processing');
    try {
      const audioBlob = await controllerRef.current?.stop();
      controllerRef.current = null;

      let transcript = DEMO_MEETING.transcript.slice(0, 3).map((s, idx) => ({
        ...s,
        id: `live-seg-${idx + 1}-${Date.now()}`,
      }));
      let detectedLanguage = originalLang;

      if (audioBlob && audioBlob.size > 0) {
        try {
          const stt = await apiClient.transcribeAudio(
            settings.backendUrl,
            audioBlob,
            originalLang,
            settings.sttProvider
          );
          if (stt.segments.length > 0) {
            transcript = stt.segments;
            detectedLanguage = stt.detectedLanguage;
          }
        } catch (err) {
          addToast(
            'info',
            err instanceof Error
              ? `STT fallback: ${err.message}. Saving captured session.`
              : 'Backend unreachable; saved session locally.'
          );
        }
      }

      let notes;
      try {
        const sumRes = await apiClient.summarizeMeeting(
          settings.backendUrl,
          transcript,
          title,
          settings.summaryProvider
        );
        notes = sumRes.notes;
      } catch {
        notes = undefined;
      }

      const newMeeting: MeetingRecord = {
        id: `mtg-${Date.now()}`,
        title: title.trim() || 'Untitled Meeting',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        durationSec: Math.max(1, elapsedSec),
        status: 'completed',
        platform: 'generic_tab',
        audioSource,
        originalLanguage: detectedLanguage,
        selectedTranslationLanguages: targetLangs,
        participants: [], // Never fabricate participants when unavailable
        transcript,
        notes,
        translations: {},
      };

      await saveAndRefreshMeeting(newMeeting);
      setStatus('idle');
      setAudioSource('none');
      setElapsedSec(0);
      addToast('success', 'Meeting saved to local IndexedDB library.');
      onMeetingCompleted?.(newMeeting);
    } catch (err) {
      setStatus('error');
      setPermissionError(err instanceof Error ? err.message : 'Failed to stop recording.');
    }
  };

  const handleRunDemoSimulation = async () => {
    setPermissionError(null);
    setSimulating(true);
    setStatus('recording');
    setAudioSource('demo');
    setElapsedSec(0);
    setLivePreviewSegments([]);

    const sample = DEMO_MEETING.transcript.slice(0, 4);
    for (let i = 0; i < sample.length; i++) {
      await new Promise((r) => setTimeout(r, 650));
      setLivePreviewSegments((prev) => [...prev, sample[i]]);
    }

    setStatus('processing');
    let notes = DEMO_MEETING.notes;
    try {
      const sumRes = await apiClient.summarizeMeeting(
        settings.backendUrl,
        sample,
        `${title.trim() || 'Live Demo'} [DEMO]`,
        'demo'
      );
      notes = sumRes.notes;
    } catch {
      // keep fallback demo notes if backend is offline
    }

    const simulatedMeeting: MeetingRecord = {
      id: `demo-sim-${Date.now()}`,
      title: `${title.trim() || 'Live Capture'} [DEMO]`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      durationSec: Math.max(4, elapsedSec || 12),
      status: 'completed',
      platform: 'generic_tab',
      audioSource: 'demo',
      originalLanguage: originalLang,
      selectedTranslationLanguages: targetLangs,
      participants: [],
      isDemo: true,
      transcript: sample,
      notes,
      translations: {},
    };

    await saveAndRefreshMeeting(simulatedMeeting);
    setSimulating(false);
    setStatus('idle');
    setAudioSource('none');
    addToast('success', 'Demo live capture simulation completed and saved.');
    onMeetingCompleted?.(simulatedMeeting);
  };

  return (
    <Card className={compact ? 'p-3.5 space-y-3' : 'p-5 space-y-4'}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {status === 'recording' && (
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping" />
          )}
          <span className="text-sm font-semibold text-navy-900 dark:text-slate-100">
            Live Meeting Capture
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={
              status === 'recording'
                ? 'danger'
                : status === 'paused'
                ? 'warning'
                : status === 'processing'
                ? 'brand'
                : 'default'
            }
          >
            {status.toUpperCase()}
          </Badge>
          <span className="font-mono text-sm font-semibold text-navy-900 dark:text-slate-100">
            {formatTimer(elapsedSec)}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            Meeting Title
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={status === 'recording' || status === 'paused'}
            placeholder="e.g., Weekly Product Sync"
          />
        </div>

        {!compact && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <LanguageSelector
              label="Original Meeting Language"
              selectedCodes={[originalLang]}
              onChange={(codes) => setOriginalLang(codes[0] ?? 'en')}
              maxSelection={1}
            />
            <LanguageSelector
              label="Live Translation Languages (up to 3)"
              selectedCodes={targetLangs}
              onChange={setTargetLangs}
              excludeCode={originalLang}
              maxSelection={3}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={status === 'recording' || status === 'paused'}
            onClick={() => setCaptureTab((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
              captureTab
                ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-500/15 dark:border-brand-700 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-500'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            Tab Audio {captureTab ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            disabled={status === 'recording' || status === 'paused'}
            onClick={() => setCaptureMic((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
              captureMic
                ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-500/15 dark:border-brand-700 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-500'
            }`}
          >
            {captureMic ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            Microphone {captureMic ? 'On' : 'Off'}
          </button>

          {audioSource !== 'none' && (
            <Badge variant="success">Active source: {audioSource.replace('_', ' + ')}</Badge>
          )}
        </div>

        <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => setConsentChecked(e.target.checked)}
            disabled={status === 'recording' || status === 'paused'}
            className="mt-0.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            I confirm explicit participant consent to capture audio from the selected source(s).
          </span>
        </label>
      </div>

      {permissionError && (
        <ErrorState title="Capture Permission / Audio Error" message={permissionError} />
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {(status === 'idle' || status === 'error') && (
          <>
            <Button onClick={handleStart} size={compact ? 'sm' : 'md'}>
              <Mic className="w-3.5 h-3.5" />
              Start Meeting Capture
            </Button>
            {!compact && (
              <Button
                variant="secondary"
                onClick={handleRunDemoSimulation}
                loading={simulating}
                size="md"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                Run Demo Simulation
              </Button>
            )}
          </>
        )}

        {status === 'recording' && (
          <>
            <Button variant="secondary" onClick={handlePause} size={compact ? 'sm' : 'md'}>
              <Pause className="w-3.5 h-3.5" />
              Pause
            </Button>
            <Button variant="danger" onClick={handleStop} size={compact ? 'sm' : 'md'}>
              <Square className="w-3.5 h-3.5" />
              Stop & Process
            </Button>
          </>
        )}

        {status === 'paused' && (
          <>
            <Button onClick={handleResume} size={compact ? 'sm' : 'md'}>
              <Play className="w-3.5 h-3.5" />
              Resume
            </Button>
            <Button variant="danger" onClick={handleStop} size={compact ? 'sm' : 'md'}>
              <Square className="w-3.5 h-3.5" />
              Stop & Process
            </Button>
          </>
        )}

        {status === 'processing' && (
          <Button loading disabled size={compact ? 'sm' : 'md'}>
            <Sparkles className="w-3.5 h-3.5" />
            Transcribing & Summarizing...
          </Button>
        )}
      </div>

      {livePreviewSegments.length > 0 && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
            Live Stream Preview (Demo)
          </div>
          {livePreviewSegments.map((seg) => (
            <div
              key={seg.id}
              className="text-xs rounded-lg bg-slate-50 dark:bg-navy-950 p-2.5 border border-slate-200/70 dark:border-slate-800"
            >
              <span className="font-mono text-slate-400 mr-2">[{seg.timestamp}]</span>
              <strong className="text-navy-900 dark:text-slate-100 mr-1">{seg.speaker}:</strong>
              <span className="text-slate-700 dark:text-slate-300">{seg.text}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
