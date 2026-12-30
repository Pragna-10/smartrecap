import React, { useState } from 'react';
import { Check, Edit3, RotateCcw, Languages } from 'lucide-react';
import { getLanguageLabel } from '../../../shared/languages';
import type { MeetingRecord, TranscriptSegment } from '../../../shared/types';
import { Badge, Button, Card, TextArea } from './ui';

interface TranscriptViewerProps {
  meeting: MeetingRecord;
  visibleTranslationLanguages: string[];
  onUpdateSegment: (segmentId: string, newText: string) => Promise<void>;
  onRestoreSegment: (segmentId: string) => Promise<void>;
}

export const TranscriptViewer: React.FC<TranscriptViewerProps> = ({
  meeting,
  visibleTranslationLanguages,
  onUpdateSegment,
  onRestoreSegment,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');

  const beginEdit = (seg: TranscriptSegment) => {
    setEditingId(seg.id);
    setDraftText(seg.text);
  };

  const saveEdit = async (segmentId: string) => {
    await onUpdateSegment(segmentId, draftText.trim());
    setEditingId(null);
  };

  return (
    <div className="space-y-3">
      {meeting.transcript.map((seg) => {
        const isEditing = editingId === seg.id;
        return (
          <Card key={seg.id} className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <code className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300">
                  {seg.timestamp}
                </code>
                <span className="text-xs font-semibold text-navy-900 dark:text-slate-100">
                  {seg.speaker}
                </span>
                {typeof seg.confidence === 'number' && (
                  <Badge variant="default">{Math.round(seg.confidence * 100)}% conf</Badge>
                )}
                {seg.isEdited && <Badge variant="warning">Edited</Badge>}
              </div>

              <div className="flex items-center gap-1">
                {seg.isEdited && seg.originalText && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onRestoreSegment(seg.id)}
                    title="Restore original transcript text"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Original
                  </Button>
                )}
                {!isEditing && (
                  <Button size="sm" variant="ghost" onClick={() => beginEdit(seg)}>
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </Button>
                )}
              </div>
            </div>

            {isEditing ? (
              <div className="space-y-2">
                <TextArea
                  rows={3}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => saveEdit(seg.id)}>
                    <Check className="w-3 h-3" />
                    Save Correction
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <div className="text-[11px] uppercase tracking-wide font-semibold text-slate-400 mb-0.5">
                  Original ({getLanguageLabel(seg.language ?? meeting.originalLanguage)})
                </div>
                <p className="text-sm text-navy-900 dark:text-slate-100 leading-relaxed">
                  {seg.text}
                </p>
              </div>
            )}

            {visibleTranslationLanguages.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                {visibleTranslationLanguages.map((langCode) => {
                  const translated = meeting.translations[langCode]?.segments[seg.id];
                  if (!translated) return null;
                  return (
                    <div
                      key={langCode}
                      className="rounded-lg bg-slate-50 dark:bg-navy-950/70 px-3 py-2 border border-slate-200/60 dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="text-[11px] font-semibold text-brand-600 dark:text-indigo-400 flex items-center gap-1">
                          <Languages className="w-3 h-3" />
                          {getLanguageLabel(langCode)}
                        </span>
                        {translated.isFallback && (
                          <Badge variant="warning">Fallback ({translated.providerUsed})</Badge>
                        )}
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {translated.translatedText}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
};
