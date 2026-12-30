import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { getProviderStatuses } from '../config.js';
import { ProviderError } from '../providers/base.js';
import { extractActionItemsService } from '../services/actionItemService.js';
import { analyzeTranscriptService } from '../services/analysisService.js';
import { usageTracker } from '../services/serviceHelper.js';
import { summarizeMeetingService } from '../services/summarizationService.js';
import { transcribeAudioService } from '../services/transcriptionService.js';
import { translateNotesService, translateSegmentsService } from '../services/translationService.js';
import type {
  AIProviderName,
  StructuredNotes,
  TranscriptSegment,
  TranslationTone,
} from '../../../shared/types.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

export const apiRouter = express.Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'smartrecap-backend',
    timestamp: new Date().toISOString(),
    usage: usageTracker.getStats(),
  });
});

apiRouter.get('/providers/status', (_req, res) => {
  res.json({
    providers: getProviderStatuses(),
    usage: usageTracker.getStats(),
  });
});

apiRouter.post('/transcribe', upload.single('audio'), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Missing audio file in multipart field "audio".', code: 'BAD_REQUEST' });
      return;
    }
    const languageHint = typeof req.body?.languageHint === 'string' ? req.body.languageHint : 'en';
    const providerName = req.body?.provider as AIProviderName | undefined;
    const result = await transcribeAudioService({
      audioBuffer: req.file.buffer,
      mimeType: req.file.mimetype,
      languageHint,
      providerName,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/summarize', async (req, res, next) => {
  try {
    const { transcript, title, provider } = req.body as {
      transcript?: TranscriptSegment[];
      title?: string;
      provider?: AIProviderName;
    };
    if (!Array.isArray(transcript) || transcript.length === 0) {
      res.status(400).json({ error: 'Transcript array is required and cannot be empty.', code: 'BAD_REQUEST' });
      return;
    }
    const result = await summarizeMeetingService({ transcript, title, providerName: provider });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/actions', async (req, res, next) => {
  try {
    const { transcript, provider } = req.body as {
      transcript?: TranscriptSegment[];
      provider?: AIProviderName;
    };
    if (!Array.isArray(transcript) || transcript.length === 0) {
      res.status(400).json({ error: 'Transcript array is required.', code: 'BAD_REQUEST' });
      return;
    }
    const result = await extractActionItemsService({ transcript, providerName: provider });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/analyze', async (req, res, next) => {
  try {
    const { transcript, provider } = req.body as {
      transcript?: TranscriptSegment[];
      provider?: AIProviderName;
    };
    if (!Array.isArray(transcript) || transcript.length === 0) {
      res.status(400).json({ error: 'Transcript array is required.', code: 'BAD_REQUEST' });
      return;
    }
    const result = await analyzeTranscriptService({ transcript, providerName: provider });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/translate/segments', async (req, res, next) => {
  try {
    const { segments, targetLanguage, tone, provider, fallbackProvider } = req.body as {
      segments?: TranscriptSegment[];
      targetLanguage?: string;
      tone?: TranslationTone;
      provider?: AIProviderName;
      fallbackProvider?: AIProviderName;
    };
    if (!Array.isArray(segments) || segments.length === 0 || !targetLanguage) {
      res.status(400).json({
        error: 'segments array and targetLanguage are required.',
        code: 'BAD_REQUEST',
      });
      return;
    }
    const result = await translateSegmentsService({
      segments,
      targetLanguage,
      tone: tone ?? 'business_professional',
      providerName: provider,
      fallbackProviderName: fallbackProvider,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

apiRouter.post('/translate/notes', async (req, res, next) => {
  try {
    const { notes, targetLanguage, tone, provider, fallbackProvider } = req.body as {
      notes?: StructuredNotes;
      targetLanguage?: string;
      tone?: TranslationTone;
      provider?: AIProviderName;
      fallbackProvider?: AIProviderName;
    };
    if (!notes || !targetLanguage) {
      res.status(400).json({
        error: 'notes object and targetLanguage are required.',
        code: 'BAD_REQUEST',
      });
      return;
    }
    const result = await translateNotesService({
      notes,
      targetLanguage,
      tone: tone ?? 'business_professional',
      providerName: provider,
      fallbackProviderName: fallbackProvider,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

apiRouter.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ProviderError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      provider: err.provider,
      retryable: err.retryable,
    });
    return;
  }
  const message = err instanceof Error ? err.message : 'Internal server error';
  res.status(500).json({ error: message, code: 'INTERNAL_ERROR' });
});
