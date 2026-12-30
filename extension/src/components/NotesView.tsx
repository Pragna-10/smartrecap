import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  CheckSquare,
  Copy,
  Download,
  Edit3,
  FileText,
  HelpCircle,
  Lightbulb,
  RefreshCw,
  Check,
  Users,
  Calendar,
  Flag,
} from 'lucide-react';
import { exportMeetingToMarkdown, exportMeetingToText } from '../../../shared/exporters';
import type { ActionItem, MeetingRecord } from '../../../shared/types';
import { useApp } from '../context/AppContext';
import { apiClient } from '../services/apiClient';
import { Badge, Button, Card, EmptyState, Input, TextArea } from './ui';

interface NotesViewProps {
  meeting: MeetingRecord;
}

export const NotesView: React.FC<NotesViewProps> = ({ meeting }) => {
  const { settings, saveAndRefreshMeeting, addToast } = useApp();
  const [regenerating, setRegenerating] = useState(false);
  const [editingSummary, setEditingSummary] = useState(false);
  const [summaryDraft, setSummaryDraft] = useState(meeting.notes?.executiveSummary ?? '');
  const [editingActionId, setEditingActionId] = useState<string | null>(null);
  const [actionDraft, setActionDraft] = useState<Partial<ActionItem>>({});

  const notes = meeting.notes;

  const handleRegenerate = async () => {
    if (meeting.transcript.length === 0) {
      addToast('error', 'Cannot summarize an empty transcript.');
      return;
    }
    setRegenerating(true);
    try {
      const res = await apiClient.summarizeMeeting(
        settings.backendUrl,
        meeting.transcript,
        meeting.title,
        settings.summaryProvider
      );
      await saveAndRefreshMeeting({
        ...meeting,
        notes: res.notes,
        usageStats: {
          estimatedTokens:
            (meeting.usageStats?.estimatedTokens ?? 0) + res.usage.estimatedTokens,
          estimatedCostUsd:
            (meeting.usageStats?.estimatedCostUsd ?? 0) + res.usage.estimatedCostUsd,
          lastProvider: res.usage.providerUsed,
        },
      });
      addToast('success', `Notes regenerated using ${res.usage.providerUsed}.`);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to regenerate notes.');
    } finally {
      setRegenerating(false);
    }
  };

  const saveSummaryEdit = async () => {
    if (!notes) return;
    await saveAndRefreshMeeting({
      ...meeting,
      notes: { ...notes, executiveSummary: summaryDraft.trim() || 'Not specified' },
    });
    setEditingSummary(false);
    addToast('success', 'Executive summary updated.');
  };

  const toggleActionComplete = async (id: string) => {
    if (!notes) return;
    const updated = notes.actionItems.map((a) =>
      a.id === id ? { ...a, completed: !a.completed } : a
    );
    await saveAndRefreshMeeting({
      ...meeting,
      notes: { ...notes, actionItems: updated },
    });
  };

  const saveActionEdit = async (id: string) => {
    if (!notes) return;
    const updated = notes.actionItems.map((a) =>
      a.id === id
        ? {
            ...a,
            task: actionDraft.task?.trim() || a.task,
            owner: actionDraft.owner?.trim() || 'Not specified',
            deadline: actionDraft.deadline?.trim() || 'Not specified',
          }
        : a
    );
    await saveAndRefreshMeeting({
      ...meeting,
      notes: { ...notes, actionItems: updated },
    });
    setEditingActionId(null);
    addToast('success', 'Action item updated.');
  };

  const handleCopyNotes = async () => {
    const md = exportMeetingToMarkdown(meeting);
    await navigator.clipboard.writeText(md);
    addToast('success', 'Meeting notes copied to clipboard.');
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const txt = exportMeetingToText(meeting);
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
    doc.save(`${meeting.title.replace(/[^a-z0-9-_]+/gi, '_')}.pdf`);
    addToast('success', 'Exported PDF report.');
  };

  if (!notes) {
    return (
      <EmptyState
        icon={<FileText className="w-8 h-8" />}
        title="No AI meeting notes generated yet"
        description="Generate structured 10-section intelligence notes from this meeting's transcript."
        action={
          <Button onClick={handleRegenerate} loading={regenerating}>
            <RefreshCw className="w-3.5 h-3.5" />
            Generate AI Notes
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="brand">Provider: {notes.providerUsed}</Badge>
          {meeting.usageStats && (
            <Badge variant="default">
              ~{meeting.usageStats.estimatedTokens} tokens (${meeting.usageStats.estimatedCostUsd.toFixed(4)})
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={handleRegenerate} loading={regenerating}>
            <RefreshCw className="w-3.5 h-3.5" />
            Regenerate
          </Button>
          <Button size="sm" variant="secondary" onClick={handleCopyNotes}>
            <Copy className="w-3.5 h-3.5" />
            Copy
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              downloadFile(
                exportMeetingToMarkdown(meeting),
                `${meeting.title.replace(/[^a-z0-9-_]+/gi, '_')}.md`,
                'text/markdown'
              )
            }
          >
            <Download className="w-3.5 h-3.5" />
            Markdown
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              downloadFile(
                exportMeetingToText(meeting),
                `${meeting.title.replace(/[^a-z0-9-_]+/gi, '_')}.txt`,
                'text/plain'
              )
            }
          >
            <Download className="w-3.5 h-3.5" />
            TXT
          </Button>
          <Button size="sm" onClick={handleExportPdf}>
            <Download className="w-3.5 h-3.5" />
            PDF
          </Button>
        </div>
      </div>

      {/* 1. Executive Summary & 2. Objective */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              1. Executive Summary
            </h3>
            {!editingSummary && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setSummaryDraft(notes.executiveSummary);
                  setEditingSummary(true);
                }}
              >
                <Edit3 className="w-3 h-3" />
                Edit
              </Button>
            )}
          </div>
          {editingSummary ? (
            <div className="space-y-2">
              <TextArea
                rows={4}
                value={summaryDraft}
                onChange={(e) => setSummaryDraft(e.target.value)}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={saveSummaryEdit}>
                  <Check className="w-3 h-3" />
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditingSummary(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-navy-900 dark:text-slate-100 leading-relaxed">
              {notes.executiveSummary}
            </p>
          )}
        </Card>

        <Card className="p-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            2. Meeting Objective
          </h3>
          <p className="text-sm text-navy-900 dark:text-slate-100 leading-relaxed">
            {notes.meetingObjective}
          </p>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3">
            <div>
              <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mb-1">
                <Users className="w-3 h-3" />
                7. Responsible Persons
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {notes.responsiblePersons.length > 0
                  ? notes.responsiblePersons.join(', ')
                  : 'Not specified'}
              </p>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mb-1">
                <Calendar className="w-3 h-3" />
                8. Deadlines
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {notes.deadlines.length > 0 ? notes.deadlines.join(' · ') : 'Not specified'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* 3. Main Discussion Points & 4. Key Takeaways */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            3. Main Discussion Points
          </h3>
          {notes.mainDiscussionPoints.length === 0 ? (
            <p className="text-xs text-slate-400">Not specified</p>
          ) : (
            <div className="space-y-2.5">
              {notes.mainDiscussionPoints.map((pt, i) => (
                <div key={i} className="text-sm border-l-2 border-brand-500 pl-3">
                  <div className="font-semibold text-navy-900 dark:text-slate-100 flex items-center gap-2">
                    <span>{pt.topic}</span>
                    {pt.timestampRef && (
                      <code className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-navy-800 text-slate-500">
                        {pt.timestampRef}
                      </code>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{pt.details}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            4. Key Takeaways
          </h3>
          <ul className="space-y-1.5 text-sm text-navy-900 dark:text-slate-100 list-disc pl-4">
            {notes.keyTakeaways.map((item, idx) => (
              <li key={idx} className="text-xs leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* 5. Decisions Made & 6. Action Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Flag className="w-3.5 h-3.5 text-emerald-500" />
            5. Decisions Made
          </h3>
          {notes.decisionsMade.length === 0 ? (
            <p className="text-xs text-slate-400">Not specified</p>
          ) : (
            <div className="space-y-2">
              {notes.decisionsMade.map((d) => (
                <div
                  key={d.id}
                  className="rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/50 p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-medium text-navy-900 dark:text-slate-100">
                      {d.decision}
                    </p>
                    {d.timestampRef && (
                      <code className="text-[10px] shrink-0 px-1.5 py-0.5 rounded bg-white dark:bg-navy-900 text-slate-500">
                        {d.timestampRef}
                      </code>
                    )}
                  </div>
                  {d.context && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{d.context}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <CheckSquare className="w-3.5 h-3.5 text-brand-500" />
            6. Action Items
          </h3>
          {notes.actionItems.length === 0 ? (
            <p className="text-xs text-slate-400">Not specified</p>
          ) : (
            <div className="space-y-2">
              {notes.actionItems.map((a) => {
                const isEditing = editingActionId === a.id;
                return (
                  <div
                    key={a.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 space-y-1.5"
                  >
                    {isEditing ? (
                      <div className="space-y-2">
                        <Input
                          value={actionDraft.task ?? a.task}
                          onChange={(e) => setActionDraft({ ...actionDraft, task: e.target.value })}
                          placeholder="Task"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            value={actionDraft.owner ?? a.owner}
                            onChange={(e) =>
                              setActionDraft({ ...actionDraft, owner: e.target.value })
                            }
                            placeholder="Owner"
                          />
                          <Input
                            value={actionDraft.deadline ?? a.deadline}
                            onChange={(e) =>
                              setActionDraft({ ...actionDraft, deadline: e.target.value })
                            }
                            placeholder="Deadline"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => saveActionEdit(a.id)}>
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingActionId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          checked={a.completed}
                          onChange={() => toggleActionComplete(a.id)}
                          className="mt-0.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                        />
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-xs font-medium ${
                              a.completed
                                ? 'line-through text-slate-400'
                                : 'text-navy-900 dark:text-slate-100'
                            }`}
                          >
                            {a.task}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500">
                            <span>Owner: {a.owner || 'Not specified'}</span>
                            <span>·</span>
                            <span>Due: {a.deadline || 'Not specified'}</span>
                            {a.timestampRef && <code>[{a.timestampRef}]</code>}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setEditingActionId(a.id);
                            setActionDraft(a);
                          }}
                          className="text-slate-400 hover:text-slate-600 p-1"
                          title="Edit action item"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* 9. Unresolved Questions & 10. Follow-up Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
            9. Unresolved Questions
          </h3>
          {notes.unresolvedQuestions.length === 0 ? (
            <p className="text-xs text-slate-400">Not specified</p>
          ) : (
            <ul className="space-y-1.5">
              {notes.unresolvedQuestions.map((q) => (
                <li
                  key={q.id}
                  className="text-xs text-navy-900 dark:text-slate-100 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 rounded-lg p-2.5"
                >
                  {q.question}
                  {q.timestampRef && (
                    <code className="ml-2 text-[10px] text-slate-500">[{q.timestampRef}]</code>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            10. Follow-up Recommendations
          </h3>
          <ul className="space-y-1.5 list-disc pl-4">
            {notes.followUpRecommendations.map((rec, i) => (
              <li key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {rec}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
};
