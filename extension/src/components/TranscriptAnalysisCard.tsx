import React, { useEffect, useState } from 'react';
import { BarChart3, MessageSquare, RefreshCw, Sparkles } from 'lucide-react';
import type { MeetingRecord } from '../../../shared/types';
import { useApp } from '../context/AppContext';
import { apiClient } from '../services/apiClient';
import { Badge, Button, Card } from './ui';

export const TranscriptAnalysisCard: React.FC<{ meeting: MeetingRecord }> = ({ meeting }) => {
  const { settings } = useApp();
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<{
    sentiment: string;
    topics: string[];
    speakerTurns: Record<string, number>;
    wordCount: number;
  } | null>(null);

  const runAnalysis = async () => {
    if (meeting.transcript.length === 0) return;
    setLoading(true);
    try {
      const res = await apiClient.analyzeTranscript(
        settings.backendUrl,
        meeting.transcript,
        settings.summaryProvider
      );
      setAnalysis(res);
    } catch {
      // Compute local fallback metrics if backend is offline
      const speakerTurns: Record<string, number> = {};
      let wordCount = 0;
      for (const s of meeting.transcript) {
        speakerTurns[s.speaker] = (speakerTurns[s.speaker] ?? 0) + 1;
        wordCount += s.text.trim().split(/\s+/).filter(Boolean).length;
      }
      setAnalysis({
        sentiment: 'neutral',
        topics: meeting.transcript.slice(0, 2).map((s) => s.text.slice(0, 40) + '...'),
        speakerTurns,
        wordCount,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAnalysis();
  }, [meeting.id]);

  if (!analysis) return null;

  const totalTurns = Object.values(analysis.speakerTurns).reduce((a, b) => a + b, 0) || 1;

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <BarChart3 className="w-3.5 h-3.5 text-brand-500" />
          Transcript Analytics
        </h3>
        <div className="flex items-center gap-2">
          <Badge variant="brand">Sentiment: {analysis.sentiment}</Badge>
          <Badge variant="default">{analysis.wordCount} words</Badge>
          <Button size="sm" variant="ghost" onClick={runAnalysis} loading={loading}>
            <RefreshCw className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <MessageSquare className="w-3 h-3" />
            Speaker Turn Distribution
          </div>
          {Object.entries(analysis.speakerTurns).map(([speaker, turns]) => {
            const pct = Math.round((turns / totalTurns) * 100);
            return (
              <div key={speaker} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-navy-900 dark:text-slate-100">{speaker}</span>
                  <span className="text-slate-500">
                    {turns} turns ({pct}%)
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-navy-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Detected Discussion Snippets
          </div>
          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
            {analysis.topics.map((t, i) => (
              <li key={i} className="truncate">
                • {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
};
