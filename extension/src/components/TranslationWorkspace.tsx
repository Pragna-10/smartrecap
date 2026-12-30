import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, Languages, RefreshCw, AlertTriangle } from 'lucide-react';
import { exportMeetingToMarkdown, exportMeetingToText } from '../../../shared/exporters';
import { getLanguageByCode, getLanguageLabel } from '../../../shared/languages';
import type { MeetingRecord, TranslationMode, TranslationTone } from '../../../shared/types';
import { useApp } from '../context/AppContext';
import { apiClient } from '../services/apiClient';
import { LanguageSelector } from './LanguageSelector';
import { Badge, Button, Card } from './ui';

interface TranslationWorkspaceProps {
  meeting: MeetingRecord;
}

const MODES: Array<{ id: TranslationMode; label: string; desc: string }> = [
  { id: 'full_transcript', label: '1. Full Transcript', desc: 'Complete translated transcript' },
  { id: 'smart_notes', label: '2. Smart Notes', desc: 'Summary, decisions & action items' },
  { id: 'live_captions', label: '3. Live Captions', desc: 'Original + translated caption stack' },
  { id: 'side_by_side', label: '4. Side-by-Side', desc: 'Original & translations in columns' },
  { id: 'export', label: '5. Export Report', desc: 'Download translated meeting report' },
];

const TONES: Array<{ id: TranslationTone; label: string }> = [
  { id: 'formal', label: 'Formal' },
  { id: 'conversational', label: 'Conversational' },
  { id: 'business_professional', label: 'Business Professional' },
  { id: 'simple', label: 'Simple Language' },
];

export const TranslationWorkspace: React.FC<TranslationWorkspaceProps> = ({ meeting }) => {
  const { settings, saveAndRefreshMeeting, addToast } = useApp();
  const [mode, setMode] = useState<TranslationMode>(settings.defaultTranslationMode);
  const [tone, setTone] = useState<TranslationTone>(settings.defaultTranslationTone);
  const [selectedLangs, setSelectedLangs] = useState<string[]>(
    meeting.selectedTranslationLanguages.length > 0
      ? meeting.selectedTranslationLanguages
      : settings.defaultTranslationLanguages
  );
  const [exportLang, setExportLang] = useState<string>(selectedLangs[0] ?? 'bn');
  const [translating, setTranslating] = useState(false);

  const handleRunTranslation = async () => {
    if (selectedLangs.length === 0) {
      addToast('error', 'Select at least one target language.');
      return;
    }
    setTranslating(true);
    try {
      const nextTranslations = { ...meeting.translations };
      for (const langCode of selectedLangs) {
        const segRes = await apiClient.translateSegments(
          settings.backendUrl,
          meeting.transcript,
          langCode,
          tone,
          settings.translationProvider,
          settings.fallbackTranslationProvider
        );

        let translatedNotes = nextTranslations[langCode]?.notes;
        if (meeting.notes) {
          const notesRes = await apiClient.translateNotes(
            settings.backendUrl,
            meeting.notes,
            langCode,
            tone,
            settings.translationProvider,
            settings.fallbackTranslationProvider
          );
          translatedNotes = notesRes.notes;
        }

        nextTranslations[langCode] = {
          languageCode: langCode,
          tone,
          segments: segRes.segments,
          notes: translatedNotes,
          updatedAt: new Date().toISOString(),
        };
      }

      await saveAndRefreshMeeting({
        ...meeting,
        selectedTranslationLanguages: selectedLangs,
        translations: nextTranslations,
      });
      if (!selectedLangs.includes(exportLang)) {
        setExportLang(selectedLangs[0]);
      }
      addToast('success', `Translated into ${selectedLangs.length} language(s).`);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Translation failed.');
    } finally {
      setTranslating(false);
    }
  };

  const downloadTranslated = (format: 'md' | 'txt' | 'pdf') => {
    const lang = exportLang || selectedLangs[0];
    if (!lang) return;
    if (format === 'md') {
      const md = exportMeetingToMarkdown(meeting, lang);
      const blob = new Blob([md], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${meeting.title.replace(/[^a-z0-9-_]+/gi, '_')}_${lang}.md`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'txt') {
      const txt = exportMeetingToText(meeting, lang);
      const blob = new Blob([txt], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${meeting.title.replace(/[^a-z0-9-_]+/gi, '_')}_${lang}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const txt = exportMeetingToText(meeting, lang);
      const lines = doc.splitTextToSize(txt, 515);
      let y = 48;
      doc.setFontSize(10);
      for (const line of lines) {
        if (y > 780) {
          doc.addPage();
          y = 48;
        }
        doc.text(line, 40, y);
        y += 14;
      }
      doc.save(`${meeting.title.replace(/[^a-z0-9-_]+/gi, '_')}_${lang}.pdf`);
    }
    addToast('success', `Exported ${format.toUpperCase()} in ${getLanguageLabel(lang)}.`);
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <Card className="p-4 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-end">
          <div className="lg:col-span-2">
            <LanguageSelector
              label="Simultaneous Translation Languages (up to 3)"
              selectedCodes={selectedLangs}
              onChange={setSelectedLangs}
              excludeCode={meeting.originalLanguage}
              maxSelection={3}
            />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Translation Tone
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as TranslationTone)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 px-3 py-2 text-xs text-navy-900 dark:text-slate-100"
              >
                {TONES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <Button onClick={handleRunTranslation} loading={translating}>
              <RefreshCw className="w-3.5 h-3.5" />
              Translate
            </Button>
          </div>
        </div>

        {/* Language availability notices */}
        {selectedLangs.some((c) => getLanguageByCode(c)?.providerSupport !== 'full') && (
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              Regional variant fidelity active: Swiss German (<code>gsw</code>) is kept distinct from
              Standard German (<code>de-DE</code>), and Scottish Gaelic (<code>gd</code>) is kept
              distinct from Scots (<code>sco</code>). Limited-support languages route to your
              configured fallback provider ({settings.fallbackTranslationProvider}).
            </div>
          </div>
        )}

        {/* 5 Translation Modes */}
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                mode === m.id
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
              }`}
              title={m.desc}
            >
              {m.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Mode 1: Full Transcript */}
      {mode === 'full_transcript' && (
        <div className="space-y-3">
          {selectedLangs.map((langCode) => {
            const t = meeting.translations[langCode];
            return (
              <Card key={langCode} className="p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-navy-900 dark:text-slate-100 flex items-center gap-2">
                    <Languages className="w-4 h-4 text-brand-500" />
                    {getLanguageLabel(langCode)}
                  </h4>
                  {t ? <Badge variant="success">Translated</Badge> : <Badge variant="warning">Pending — Click Translate</Badge>}
                </div>
                {t && (
                  <div className="space-y-2">
                    {meeting.transcript.map((seg) => (
                      <div key={seg.id} className="text-xs leading-relaxed border-b border-slate-100 dark:border-slate-800/70 pb-2 last:border-0">
                        <span className="font-mono text-slate-400 mr-2">[{seg.timestamp}]</span>
                        <span className="font-semibold text-navy-900 dark:text-slate-100 mr-1.5">
                          {seg.speaker}:
                        </span>
                        <span className="text-slate-700 dark:text-slate-200">
                          {t.segments[seg.id]?.translatedText ?? 'Not translated yet.'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Mode 2: Smart Notes Translation */}
      {mode === 'smart_notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {selectedLangs.map((langCode) => {
            const tNotes = meeting.translations[langCode]?.notes;
            return (
              <Card key={langCode} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
                    {getLanguageLabel(langCode)} — Smart Notes
                  </h4>
                  {tNotes?.isFallback && <Badge variant="warning">Fallback</Badge>}
                </div>
                {!tNotes ? (
                  <p className="text-xs text-slate-400">
                    Click Translate above to generate translated smart notes for this language.
                  </p>
                ) : (
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="font-semibold text-slate-500 uppercase mb-1">Executive Summary</div>
                      <p className="text-navy-900 dark:text-slate-100 leading-relaxed">{tNotes.executiveSummary}</p>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-500 uppercase mb-1">Decisions</div>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-200">
                        {tNotes.decisionsMade.map((d, i) => <li key={i}>{d}</li>)}
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-500 uppercase mb-1">Action Items</div>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-200">
                        {tNotes.actionItems.map((a, i) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Mode 3: Live Captions */}
      {mode === 'live_captions' && (
        <div className="space-y-3">
          {meeting.transcript.map((seg) => (
            <Card key={seg.id} className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <code>[{seg.timestamp}]</code>
                <span className="font-semibold text-navy-900 dark:text-slate-100">{seg.speaker}</span>
              </div>
              <div className="text-sm font-medium text-navy-900 dark:text-slate-100">
                <span className="text-xs text-slate-400 block">Original:</span>
                "{seg.text}"
              </div>
              <div className="space-y-1.5 pt-1">
                {selectedLangs.map((langCode) => {
                  const text = meeting.translations[langCode]?.segments[seg.id]?.translatedText;
                  if (!text) return null;
                  return (
                    <div key={langCode} className="text-sm text-slate-700 dark:text-slate-200">
                      <span className="text-xs font-semibold text-brand-600 dark:text-indigo-400 block">
                        {getLanguageLabel(langCode)}:
                      </span>
                      "{text}"
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Mode 4: Side-by-Side */}
      {mode === 'side_by_side' && (
        <div className="space-y-3">
          {meeting.transcript.map((seg) => (
            <Card key={seg.id} className="p-4">
              <div className="text-xs text-slate-400 mb-2">
                <code>[{seg.timestamp}]</code> · <strong>{seg.speaker}</strong>
              </div>
              <div
                className="grid gap-3"
                style={{
                  gridTemplateColumns: `repeat(${Math.min(4, 1 + selectedLangs.length)}, minmax(0, 1fr))`,
                }}
              >
                <div className="rounded-lg bg-slate-50 dark:bg-navy-950 p-3 text-xs">
                  <div className="font-semibold text-slate-500 mb-1">
                    Original ({getLanguageLabel(meeting.originalLanguage)})
                  </div>
                  <p className="text-navy-900 dark:text-slate-100 leading-relaxed">{seg.text}</p>
                </div>
                {selectedLangs.map((langCode) => (
                  <div key={langCode} className="rounded-lg bg-brand-50/40 dark:bg-brand-500/10 p-3 text-xs">
                    <div className="font-semibold text-brand-700 dark:text-indigo-300 mb-1">
                      {getLanguageLabel(langCode)}
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      {meeting.translations[langCode]?.segments[seg.id]?.translatedText ??
                        'Pending translation...'}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Mode 5: Export Translation */}
      {mode === 'export' && (
        <Card className="p-5 space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
              Export Translated Meeting Report
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Includes original transcript, translated segments, and translated structured notes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={exportLang}
              onChange={(e) => setExportLang(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 px-3 py-2 text-xs text-navy-900 dark:text-slate-100"
            >
              {selectedLangs.map((code) => (
                <option key={code} value={code}>
                  {getLanguageLabel(code)}
                </option>
              ))}
            </select>
            <Button size="sm" variant="secondary" onClick={() => downloadTranslated('md')}>
              <Download className="w-3.5 h-3.5" />
              Export Markdown
            </Button>
            <Button size="sm" variant="secondary" onClick={() => downloadTranslated('txt')}>
              <Download className="w-3.5 h-3.5" />
              Export TXT
            </Button>
            <Button size="sm" onClick={() => downloadTranslated('pdf')}>
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
