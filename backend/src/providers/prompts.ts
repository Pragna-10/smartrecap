import { getLanguageByCode } from '../../../shared/languages.js';
import type {
  ActionItem,
  AIProviderName,
  StructuredNotes,
  TranscriptSegment,
  TranslatedNotes,
  TranslationTone,
} from '../../../shared/types.js';
import { ProviderError } from './base.js';

export const SUMMARY_SYSTEM_PROMPT = `You are SmartRecap, an AI meeting intelligence engine.
Analyze the provided timestamped transcript and return ONLY valid JSON matching this exact schema:
{
  "executiveSummary": "string",
  "meetingObjective": "string",
  "mainDiscussionPoints": [{"topic": "string", "details": "string", "timestampRef": "string"}],
  "keyTakeaways": ["string"],
  "decisionsMade": [{"id": "string", "decision": "string", "context": "string", "timestampRef": "string"}],
  "actionItems": [{"id": "string", "task": "string", "owner": "string", "deadline": "string", "completed": false, "timestampRef": "string", "priority": "medium"}],
  "responsiblePersons": ["string"],
  "deadlines": ["string"],
  "unresolvedQuestions": [{"id": "string", "question": "string", "raisedBy": "string", "timestampRef": "string"}],
  "followUpRecommendations": ["string"]
}
STRICT RULES:
- Never fabricate decisions, names, deadlines, or action owners.
- When information is unavailable in the transcript, use "Not specified".
- Include transcript timestamp references wherever possible.`;

export function buildSummaryUserPrompt(transcript: TranscriptSegment[], title?: string): string {
  const lines = transcript.map((s) => `[${s.timestamp}] ${s.speaker}: ${s.text}`).join('\n');
  return `Meeting Title: ${title ?? 'Untitled Meeting'}\n\nTranscript:\n${lines}`;
}

export function buildTranslationPrompt(
  targetLanguageCode: string,
  tone: TranslationTone,
  payloadJson: string
): string {
  const lang = getLanguageByCode(targetLanguageCode);
  const langDesc = lang
    ? `${lang.name} (${lang.nativeName}, code: ${lang.code}, region: ${lang.regionalVariant})`
    : targetLanguageCode;

  return `Translate the JSON payload into ${langDesc} using a "${tone.replace('_', ' ')}" tone.
CRITICAL RULES:
- Preserve technical terminology, proper names, dates, numbers, and product names.
- Swiss German (gsw) is NOT Standard German (de-DE); Scottish Gaelic (gd) is NOT Scots (sco). Never substitute another language.
- Return ONLY valid JSON with the exact same keys/structure as the input.

Input JSON:
${payloadJson}`;
}

export function parseJsonFromModel<T>(raw: string, provider: AIProviderName): T {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new ProviderError(
      `Model returned invalid JSON from ${provider}`,
      provider,
      502,
      'INVALID_MODEL_JSON',
      false
    );
  }
}

export function normalizeStructuredNotes(
  partial: Partial<StructuredNotes>,
  provider: AIProviderName
): StructuredNotes {
  return {
    executiveSummary: partial.executiveSummary || 'Not specified',
    meetingObjective: partial.meetingObjective || 'Not specified',
    mainDiscussionPoints: Array.isArray(partial.mainDiscussionPoints)
      ? partial.mainDiscussionPoints
      : [],
    keyTakeaways: Array.isArray(partial.keyTakeaways) && partial.keyTakeaways.length > 0
      ? partial.keyTakeaways
      : ['Not specified'],
    decisionsMade: Array.isArray(partial.decisionsMade) ? partial.decisionsMade : [],
    actionItems: Array.isArray(partial.actionItems)
      ? partial.actionItems.map((a: Partial<ActionItem>, idx: number) => ({
          id: a.id || `act-${idx + 1}`,
          task: a.task || 'Not specified',
          owner: a.owner || 'Not specified',
          deadline: a.deadline || 'Not specified',
          completed: Boolean(a.completed),
          timestampRef: a.timestampRef,
          priority: a.priority ?? 'medium',
        }))
      : [],
    responsiblePersons:
      Array.isArray(partial.responsiblePersons) && partial.responsiblePersons.length > 0
        ? partial.responsiblePersons
        : ['Not specified'],
    deadlines:
      Array.isArray(partial.deadlines) && partial.deadlines.length > 0
        ? partial.deadlines
        : ['Not specified'],
    unresolvedQuestions: Array.isArray(partial.unresolvedQuestions)
      ? partial.unresolvedQuestions
      : [],
    followUpRecommendations:
      Array.isArray(partial.followUpRecommendations) && partial.followUpRecommendations.length > 0
        ? partial.followUpRecommendations
        : ['Not specified'],
    generatedAt: new Date().toISOString(),
    providerUsed: provider,
  };
}

export function normalizeTranslatedNotes(
  partial: Partial<TranslatedNotes>,
  provider: AIProviderName
): TranslatedNotes {
  return {
    executiveSummary: partial.executiveSummary || 'Not specified',
    meetingObjective: partial.meetingObjective || 'Not specified',
    decisionsMade: Array.isArray(partial.decisionsMade) ? partial.decisionsMade : [],
    actionItems: Array.isArray(partial.actionItems) ? partial.actionItems : [],
    keyTakeaways: Array.isArray(partial.keyTakeaways) ? partial.keyTakeaways : [],
    providerUsed: provider,
  };
}
