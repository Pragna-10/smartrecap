export type MeetingStatus = 'idle' | 'recording' | 'paused' | 'processing' | 'completed' | 'error';

export type AudioSourceType = 'tab' | 'microphone' | 'tab_and_mic' | 'demo' | 'none';

export type PlatformType = 'google_meet' | 'ms_teams' | 'zoom_web' | 'generic_tab';

export type TranslationMode =
  | 'full_transcript'
  | 'smart_notes'
  | 'live_captions'
  | 'side_by_side'
  | 'export';

export type TranslationTone =
  | 'formal'
  | 'conversational'
  | 'business_professional'
  | 'simple';

export type AIProviderName = 'demo' | 'openai' | 'anthropic' | 'google';

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  regionGroup: 'Default' | 'Indian' | 'European';
  regionalVariant: string;
  providerSupport: 'full' | 'partial' | 'fallback_only';
  availabilityNote: string;
}

export interface TranscriptSegment {
  id: string;
  startTimeSec: number;
  endTimeSec: number;
  timestamp: string; // e.g. "00:12"
  speaker: string;   // e.g. "Speaker 1" or participant name if available
  text: string;
  originalText?: string; // preserved if user manually edits
  confidence?: number;   // 0..1 when available
  language?: string;
  isEdited?: boolean;
}

export interface ActionItem {
  id: string;
  task: string;
  owner: string;      // "Not specified" when unavailable
  deadline: string;   // "Not specified" when unavailable
  completed: boolean;
  timestampRef?: string;
  priority?: 'high' | 'medium' | 'low';
}

export interface DecisionItem {
  id: string;
  decision: string;
  context?: string;
  timestampRef?: string;
}

export interface UnresolvedQuestion {
  id: string;
  question: string;
  raisedBy?: string;
  timestampRef?: string;
}

export interface StructuredNotes {
  executiveSummary: string;
  meetingObjective: string;
  mainDiscussionPoints: Array<{ topic: string; details: string; timestampRef?: string }>;
  keyTakeaways: string[];
  decisionsMade: DecisionItem[];
  actionItems: ActionItem[];
  responsiblePersons: string[]; // "Not specified" if none
  deadlines: string[];          // "Not specified" if none
  unresolvedQuestions: UnresolvedQuestion[];
  followUpRecommendations: string[];
  generatedAt: string;
  providerUsed: AIProviderName;
}

export interface TranslatedSegment {
  segmentId: string;
  translatedText: string;
  providerUsed: AIProviderName;
  isFallback?: boolean;
  warning?: string;
}

export interface TranslatedNotes {
  executiveSummary: string;
  meetingObjective: string;
  decisionsMade: string[];
  actionItems: string[];
  keyTakeaways: string[];
  providerUsed: AIProviderName;
  isFallback?: boolean;
  warning?: string;
}

export interface MeetingTranslation {
  languageCode: string;
  tone: TranslationTone;
  segments: Record<string, TranslatedSegment>; // keyed by segmentId
  notes?: TranslatedNotes;
  updatedAt: string;
}

export interface MeetingRecord {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  durationSec: number;
  status: MeetingStatus;
  platform: PlatformType;
  audioSource: AudioSourceType;
  originalLanguage: string;
  selectedTranslationLanguages: string[]; // max 3
  participants: string[]; // only populated when actually available
  isDemo?: boolean;
  transcript: TranscriptSegment[];
  notes?: StructuredNotes;
  translations: Record<string, MeetingTranslation>; // keyed by languageCode
  usageStats?: {
    estimatedTokens: number;
    estimatedCostUsd: number;
    lastProvider: AIProviderName;
  };
}

export interface ExtensionSettings {
  theme: 'light' | 'dark';
  onboardingCompleted: boolean;
  backendUrl: string;
  defaultOriginalLanguage: string;
  defaultTranslationLanguages: string[];
  defaultTranslationTone: TranslationTone;
  defaultTranslationMode: TranslationMode;
  sttProvider: AIProviderName;
  summaryProvider: AIProviderName;
  translationProvider: AIProviderName;
  fallbackTranslationProvider: AIProviderName;
  dataRetentionDays: number; // 0 = forever
  autoDeleteAudioAfterTranscription: boolean;
  showDemoBanner: boolean;
}

export interface ProviderStatusInfo {
  provider: AIProviderName;
  configured: boolean;
  label: string;
  capabilities: ('stt' | 'summary' | 'translation' | 'actions')[];
}

export interface ApiUsageEstimate {
  estimatedTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
  providerUsed: AIProviderName;
  isFallback?: boolean;
}
