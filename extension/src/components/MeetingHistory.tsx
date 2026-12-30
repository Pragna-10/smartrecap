import React, { useMemo, useState } from 'react';
import { Calendar, FolderOpen, Search, Trash2, Languages } from 'lucide-react';
import { getLanguageLabel, SUPPORTED_LANGUAGES } from '../../../shared/languages';
import type { MeetingRecord } from '../../../shared/types';
import { useApp } from '../context/AppContext';
import { deleteMeeting } from '../storage/db';
import { Badge, Button, Card, EmptyState, Input } from './ui';

interface MeetingHistoryProps {
  onOpenMeeting: (meeting: MeetingRecord) => void;
}

export const MeetingHistory: React.FC<MeetingHistoryProps> = ({ onOpenMeeting }) => {
  const { meetings, refreshMeetings, addToast } = useApp();
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState<'all' | '7d' | '30d'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();
    return meetings.filter((m) => {
      if (langFilter !== 'all') {
        const hasLang =
          m.originalLanguage === langFilter ||
          m.selectedTranslationLanguages.includes(langFilter) ||
          Boolean(m.translations[langFilter]);
        if (!hasLang) return false;
      }

      if (dateFilter !== 'all') {
        const days = dateFilter === '7d' ? 7 : 30;
        if (now - new Date(m.createdAt).getTime() > days * 86400000) return false;
      }

      if (!q) return true;
      const inTitle = m.title.toLowerCase().includes(q);
      const inTranscript = m.transcript.some(
        (s) => s.text.toLowerCase().includes(q) || s.speaker.toLowerCase().includes(q)
      );
      const inActions = m.notes?.actionItems.some(
        (a) => a.task.toLowerCase().includes(q) || a.owner.toLowerCase().includes(q)
      );
      return inTitle || inTranscript || Boolean(inActions);
    });
  }, [meetings, query, langFilter, dateFilter]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteMeeting(id);
    await refreshMeetings();
    addToast('info', 'Meeting deleted from IndexedDB.');
  };

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, transcript, or action items..."
              className="pl-9"
            />
          </div>
          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 px-3 py-2 text-xs text-navy-900 dark:text-slate-100"
          >
            <option value="all">All Languages</option>
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} ({l.code})
              </option>
            ))}
          </select>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as 'all' | '7d' | '30d')}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 px-3 py-2 text-xs text-navy-900 dark:text-slate-100"
          >
            <option value="all">All Dates</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="w-8 h-8" />}
          title="No matching meetings"
          description="Try clearing your search query or start a new meeting capture."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((m) => (
            <Card
              key={m.id}
              onClick={() => onOpenMeeting(m)}
              className="p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-semibold text-navy-900 dark:text-slate-100 line-clamp-1">
                    {m.title}
                  </h4>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {m.isDemo && <Badge variant="demo">DEMO</Badge>}
                    <Badge variant="default">{m.status}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1.5">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(m.createdAt).toLocaleDateString()}
                  </span>
                  <span>{Math.floor(m.durationSec / 60)}m {m.durationSec % 60}s</span>
                  <span className="flex items-center gap-1">
                    <Languages className="w-3 h-3" />
                    {getLanguageLabel(m.originalLanguage)}
                  </span>
                </div>
                {m.notes?.executiveSummary && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
                    {m.notes.executiveSummary}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400">
                  {m.transcript.length} segments · {m.notes?.actionItems.length ?? 0} actions
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => handleDelete(e, m.id)}
                  className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
