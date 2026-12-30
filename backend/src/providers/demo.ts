import { DEMO_MEETING } from '../../../shared/demoData.js';
import { getLanguageByCode } from '../../../shared/languages.js';
import type {
  ActionItem,
  StructuredNotes,
  TranscriptSegment,
  TranslatedNotes,
  TranslatedSegment,
  TranslationTone,
} from '../../../shared/types.js';
import {
  type ActionItemsResult,
  type AIProvider,
  type AnalysisResult,
  estimateTokens,
  type SummaryResult,
  type TranscriptionResult,
  type TranslateNotesResult,
  type TranslateSegmentsResult,
} from './base.js';

/**
 * Deterministic, zero-key Demo/Fallback Provider.
 * Clearly labels outputs as demo/fallback and never fabricates decisions, names, or deadlines.
 */
export class DemoProvider implements AIProvider {
  readonly name = 'demo' as const;

  isConfigured(): boolean {
    return true;
  }

  supportsLanguage(): boolean {
    return true;
  }

  async transcribeAudio(
    audioBuffer: Buffer,
    _mimeType: string,
    languageHint = 'en'
  ): Promise<TranscriptionResult> {
    const start = Date.now();
    // Return a clearly-labeled demo transcription segment when no live STT key is configured
    const byteKb = Math.max(1, Math.round(audioBuffer.length / 1024));
    const segments: TranscriptSegment[] = [
      {
        id: `demo-seg-${Date.now()}`,
        startTimeSec: 0,
        endTimeSec: 8,
        timestamp: '00:00',
        speaker: 'Speaker 1',
        text: `[Demo Transcription — ${byteKb} KB audio received] Live speech-to-text requires an OpenAI or Google API key in backend .env. Configure STT_PROVIDER to enable live transcription.`,
        confidence: 0.99,
        language: languageHint,
      },
    ];
    return {
      segments,
      detectedLanguage: languageHint,
      usage: {
        estimatedTokens: 45,
        estimatedCostUsd: 0,
        latencyMs: Date.now() - start,
        providerUsed: 'demo',
      },
    };
  }

  async summarizeMeeting(
    transcript: TranscriptSegment[],
    title = 'Untitled Meeting'
  ): Promise<SummaryResult> {
    const start = Date.now();
    const joined = transcript.map((s) => `${s.speaker}: ${s.text}`).join('\n');
    const tokens = estimateTokens(joined);

    // If this matches the built-in demo transcript, return the curated demo notes
    const isDemoTranscript =
      transcript.length > 0 && transcript[0]?.id === DEMO_MEETING.transcript[0]?.id;
    if (isDemoTranscript && DEMO_MEETING.notes) {
      return {
        notes: {
          ...DEMO_MEETING.notes,
          generatedAt: new Date().toISOString(),
          providerUsed: 'demo',
        },
        usage: {
          estimatedTokens: tokens,
          estimatedCostUsd: 0,
          latencyMs: Date.now() - start,
          providerUsed: 'demo',
        },
      };
    }

    // Rule-based extraction on user-provided transcript without fabricating facts
    const actionItems = this.extractActionsDeterministic(transcript);
    const decisions = transcript
      .filter((s) => /\b(agreed|decided|decision|approve|approved|prioritize|defer)\b/i.test(s.text))
      .map((s, idx) => ({
        id: `dec-${idx + 1}`,
        decision: s.text,
        timestampRef: s.timestamp,
      }));

    const unresolvedQuestions = transcript
      .filter((s) => s.text.includes('?') || /\b(open question|unresolved|still need)\b/i.test(s.text))
      .map((s, idx) => ({
        id: `uq-${idx + 1}`,
        question: s.text,
        raisedBy: s.speaker,
        timestampRef: s.timestamp,
      }));

    const owners = Array.from(
      new Set(actionItems.map((a) => a.owner).filter((o) => o && o !== 'Not specified'))
    );
    const deadlines = Array.from(
      new Set(actionItems.map((a) => a.deadline).filter((d) => d && d !== 'Not specified'))
    );

    const notes: StructuredNotes = {
      executiveSummary:
        transcript.length > 0
          ? `[Demo Summary for "${title}"] Processed ${transcript.length} transcript segments. ${decisions.length} decision(s) and ${actionItems.length} action item(s) identified.`
          : 'Not specified',
      meetingObjective:
        transcript[0]?.text ? `Discussed starting at ${transcript[0].timestamp}: ${transcript[0].text.slice(0, 140)}` : 'Not specified',
      mainDiscussionPoints: transcript.slice(0, 4).map((s) => ({
        topic: `${s.speaker} (${s.timestamp})`,
        details: s.text,
        timestampRef: s.timestamp,
      })),
      keyTakeaways:
        transcript.length > 0
          ? transcript.slice(0, 3).map((s) => `[${s.timestamp}] ${s.text}`)
          : ['Not specified'],
      decisionsMade: decisions,
      actionItems,
      responsiblePersons: owners.length > 0 ? owners : ['Not specified'],
      deadlines: deadlines.length > 0 ? deadlines : ['Not specified'],
      unresolvedQuestions,
      followUpRecommendations:
        unresolvedQuestions.length > 0
          ? ['Review unresolved questions raised during the meeting and assign owners.']
          : ['Not specified'],
      generatedAt: new Date().toISOString(),
      providerUsed: 'demo',
    };

    return {
      notes,
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: 0,
        latencyMs: Date.now() - start,
        providerUsed: 'demo',
      },
    };
  }

  private extractActionsDeterministic(transcript: TranscriptSegment[]): ActionItem[] {
    const items: ActionItem[] = [];
    for (const seg of transcript) {
      if (/\b(will|need to|action|follow up|prepare|send|finalize|schedule)\b/i.test(seg.text)) {
        const deadlineMatch = seg.text.match(
          /\b(by\s+[A-Za-z0-9,\s]+?(?=\.|,|and|$)|before\s+[A-Za-z0-9,\s]+?(?=\.|,|$)|next week)\b/i
        );
        items.push({
          id: `act-${items.length + 1}`,
          task: seg.text,
          owner: seg.speaker || 'Not specified',
          deadline: deadlineMatch ? deadlineMatch[0].trim() : 'Not specified',
          completed: false,
          timestampRef: seg.timestamp,
          priority: 'medium',
        });
      }
    }
    return items;
  }

  async extractActionItems(transcript: TranscriptSegment[]): Promise<ActionItemsResult> {
    const start = Date.now();
    const actionItems = this.extractActionsDeterministic(transcript);
    const tokens = estimateTokens(transcript.map((t) => t.text).join(' '));
    return {
      actionItems,
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: 0,
        latencyMs: Date.now() - start,
        providerUsed: 'demo',
      },
    };
  }

  async translateSegments(
    segments: TranscriptSegment[],
    targetLanguage: string,
    tone: TranslationTone
  ): Promise<TranslateSegmentsResult> {
    const start = Date.now();
    const langInfo = getLanguageByCode(targetLanguage);
    const prebuilt = DEMO_MEETING.translations[targetLanguage];
    const result: Record<string, TranslatedSegment> = {};

    for (const seg of segments) {
      const prebuiltSeg = prebuilt?.segments[seg.id];
      if (prebuiltSeg) {
        result[seg.id] = prebuiltSeg;
      } else {
        result[seg.id] = {
          segmentId: seg.id,
          translatedText: `[Demo ${langInfo?.name ?? targetLanguage} (${targetLanguage}) · ${tone}] ${seg.text}`,
          providerUsed: 'demo',
          isFallback: true,
          warning:
            'Demo translation mode active. Configure an AI provider key in backend .env for live neural translation.',
        };
      }
    }

    const tokens = estimateTokens(segments.map((s) => s.text).join(' '));
    return {
      segments: result,
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: 0,
        latencyMs: Date.now() - start,
        providerUsed: 'demo',
        isFallback: true,
      },
    };
  }

  async translateNotes(
    notes: StructuredNotes,
    targetLanguage: string,
    tone: TranslationTone
  ): Promise<TranslateNotesResult> {
    const start = Date.now();
    const langInfo = getLanguageByCode(targetLanguage);
    const prebuilt = DEMO_MEETING.translations[targetLanguage]?.notes;
    if (prebuilt && notes.providerUsed === 'demo') {
      return {
        notes: prebuilt,
        usage: {
          estimatedTokens: 320,
          estimatedCostUsd: 0,
          latencyMs: Date.now() - start,
          providerUsed: 'demo',
        },
      };
    }

    const tag = `[Demo ${langInfo?.name ?? targetLanguage} (${targetLanguage}) · ${tone}]`;
    const translated: TranslatedNotes = {
      executiveSummary: `${tag} ${notes.executiveSummary}`,
      meetingObjective: `${tag} ${notes.meetingObjective}`,
      decisionsMade: notes.decisionsMade.map((d) => `${tag} ${d.decision}`),
      actionItems: notes.actionItems.map((a) => `${tag} ${a.task} (${a.owner} · ${a.deadline})`),
      keyTakeaways: notes.keyTakeaways.map((k) => `${tag} ${k}`),
      providerUsed: 'demo',
      isFallback: true,
      warning: 'Demo translation mode active. Configure an AI provider key for live neural translation.',
    };

    return {
      notes: translated,
      usage: {
        estimatedTokens: estimateTokens(notes.executiveSummary),
        estimatedCostUsd: 0,
        latencyMs: Date.now() - start,
        providerUsed: 'demo',
        isFallback: true,
      },
    };
  }

  async analyzeTranscript(transcript: TranscriptSegment[]): Promise<AnalysisResult> {
    const start = Date.now();
    const speakerTurns: Record<string, number> = {};
    let wordCount = 0;

    for (const seg of transcript) {
      speakerTurns[seg.speaker] = (speakerTurns[seg.speaker] ?? 0) + 1;
      wordCount += seg.text.trim().split(/\s+/).filter(Boolean).length;
    }

    return {
      sentiment: 'neutral',
      topics: transcript.slice(0, 3).map((s) => s.text.slice(0, 48) + '...'),
      speakerTurns,
      wordCount,
      usage: {
        estimatedTokens: estimateTokens(transcript.map((s) => s.text).join(' ')),
        estimatedCostUsd: 0,
        latencyMs: Date.now() - start,
        providerUsed: 'demo',
      },
    };
  }
}
