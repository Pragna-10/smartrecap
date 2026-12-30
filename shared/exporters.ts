import { getLanguageLabel } from './languages.js';
import type { MeetingRecord } from './types.js';

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

/**
 * Generates a clean Markdown report of a meeting (including optional translated notes/transcript).
 */
export function exportMeetingToMarkdown(meeting: MeetingRecord, translationLangCode?: string): string {
  const lines: string[] = [];
  const translation = translationLangCode ? meeting.translations[translationLangCode] : undefined;
  const langTitle = translationLangCode ? ` — ${getLanguageLabel(translationLangCode)} Translation` : '';

  lines.push(`# ${meeting.title}${langTitle}`);
  lines.push('');
  if (meeting.isDemo) {
    lines.push('> **DEMO DATA**: This is sample meeting data for demonstration purposes.');
    lines.push('');
  }
  lines.push(`- **Date**: ${new Date(meeting.createdAt).toLocaleString()}`);
  lines.push(`- **Duration**: ${formatDuration(meeting.durationSec)}`);
  lines.push(`- **Status**: ${meeting.status}`);
  lines.push(`- **Original Language**: ${getLanguageLabel(meeting.originalLanguage)}`);
  lines.push(
    `- **Participants**: ${meeting.participants.length > 0 ? meeting.participants.join(', ') : 'Not specified'}`
  );
  lines.push('');

  if (meeting.notes) {
    const notes = meeting.notes;
    const tNotes = translation?.notes;

    lines.push('## 1. Executive Summary');
    lines.push(tNotes?.executiveSummary ?? notes.executiveSummary);
    lines.push('');

    lines.push('## 2. Meeting Objective');
    lines.push(tNotes?.meetingObjective ?? notes.meetingObjective);
    lines.push('');

    lines.push('## 3. Main Discussion Points');
    if (notes.mainDiscussionPoints.length === 0) {
      lines.push('Not specified');
    } else {
      notes.mainDiscussionPoints.forEach((pt) => {
        const ref = pt.timestampRef ? ` (${pt.timestampRef})` : '';
        lines.push(`- **${pt.topic}**${ref}: ${pt.details}`);
      });
    }
    lines.push('');

    lines.push('## 4. Key Takeaways');
    const takeaways = tNotes?.keyTakeaways ?? notes.keyTakeaways;
    if (takeaways.length === 0) {
      lines.push('Not specified');
    } else {
      takeaways.forEach((item) => lines.push(`- ${item}`));
    }
    lines.push('');

    lines.push('## 5. Decisions Made');
    if (tNotes?.decisionsMade && tNotes.decisionsMade.length > 0) {
      tNotes.decisionsMade.forEach((d) => lines.push(`- ${d}`));
    } else if (notes.decisionsMade.length === 0) {
      lines.push('Not specified');
    } else {
      notes.decisionsMade.forEach((d) => {
        const ref = d.timestampRef ? ` [${d.timestampRef}]` : '';
        lines.push(`- ${d.decision}${ref}`);
      });
    }
    lines.push('');

    lines.push('## 6. Action Items');
    if (tNotes?.actionItems && tNotes.actionItems.length > 0) {
      tNotes.actionItems.forEach((a) => lines.push(`- [ ] ${a}`));
    } else if (notes.actionItems.length === 0) {
      lines.push('Not specified');
    } else {
      notes.actionItems.forEach((a) => {
        const check = a.completed ? 'x' : ' ';
        const ref = a.timestampRef ? ` (${a.timestampRef})` : '';
        lines.push(`- [${check}] **${a.task}** — Owner: ${a.owner || 'Not specified'} | Deadline: ${a.deadline || 'Not specified'}${ref}`);
      });
    }
    lines.push('');

    lines.push('## 7. Responsible Persons');
    lines.push(notes.responsiblePersons.length > 0 ? notes.responsiblePersons.join(', ') : 'Not specified');
    lines.push('');

    lines.push('## 8. Deadlines');
    lines.push(notes.deadlines.length > 0 ? notes.deadlines.map((d) => `- ${d}`).join('\n') : 'Not specified');
    lines.push('');

    lines.push('## 9. Unresolved Questions');
    if (notes.unresolvedQuestions.length === 0) {
      lines.push('Not specified');
    } else {
      notes.unresolvedQuestions.forEach((q) => {
        const ref = q.timestampRef ? ` [${q.timestampRef}]` : '';
        lines.push(`- ${q.question}${ref}`);
      });
    }
    lines.push('');

    lines.push('## 10. Follow-up Recommendations');
    if (notes.followUpRecommendations.length === 0) {
      lines.push('Not specified');
    } else {
      notes.followUpRecommendations.forEach((r) => lines.push(`- ${r}`));
    }
    lines.push('');
  }

  lines.push('## Transcript');
  if (meeting.transcript.length === 0) {
    lines.push('No transcript segments recorded.');
  } else {
    meeting.transcript.forEach((seg) => {
      lines.push(`**[${seg.timestamp}] ${seg.speaker}:** ${seg.text}`);
      const translatedSeg = translation?.segments[seg.id];
      if (translatedSeg) {
        lines.push(`> *${getLanguageLabel(translationLangCode!)}:* ${translatedSeg.translatedText}`);
      }
      lines.push('');
    });
  }

  return lines.join('\n');
}

/**
 * Generates a plain-text (TXT) export of a meeting.
 */
export function exportMeetingToText(meeting: MeetingRecord, translationLangCode?: string): string {
  const md = exportMeetingToMarkdown(meeting, translationLangCode);
  return md
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^>\s?/gm, '  ');
}
