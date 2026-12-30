import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { DEMO_MEETING } from '../../shared/demoData.js';
import { app } from '../src/index.js';

describe('SmartRecap Backend API', () => {
  it('GET /api/health returns ok and usage stats', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.service).toBe('smartrecap-backend');
    expect(res.body.usage).toBeDefined();
  });

  it('GET /api/providers/status lists demo as configured and does not leak API keys', async () => {
    const res = await request(app).get('/api/providers/status');
    expect(res.status).toBe(200);
    const bodyText = JSON.stringify(res.body);
    expect(bodyText).not.toContain('sk-');
    const demo = res.body.providers.find((p: { provider: string }) => p.provider === 'demo');
    expect(demo.configured).toBe(true);
  });

  it('POST /api/summarize returns 400 on empty transcript', async () => {
    const res = await request(app).post('/api/summarize').send({ transcript: [] });
    expect(res.status).toBe(400);
  });

  it('POST /api/summarize generates structured 10-section notes in demo mode', async () => {
    const res = await request(app)
      .post('/api/summarize')
      .send({
        title: DEMO_MEETING.title,
        transcript: DEMO_MEETING.transcript,
        provider: 'demo',
      });
    expect(res.status).toBe(200);
    expect(res.body.notes.executiveSummary).toBeTruthy();
    expect(res.body.notes.actionItems.length).toBeGreaterThan(0);
    expect(res.body.notes.unresolvedQuestions.length).toBe(2);
    expect(res.body.usage.providerUsed).toBe('demo');
  });

  it('POST /api/translate/segments translates into Bengali and keeps Swiss German distinct from German', async () => {
    const bnRes = await request(app)
      .post('/api/translate/segments')
      .send({
        segments: [DEMO_MEETING.transcript[0]],
        targetLanguage: 'bn',
        tone: 'business_professional',
        provider: 'demo',
      });
    expect(bnRes.status).toBe(200);
    expect(bnRes.body.segments['seg-1'].translatedText).toContain('Q1');

    const gswRes = await request(app)
      .post('/api/translate/segments')
      .send({
        segments: [DEMO_MEETING.transcript[0]],
        targetLanguage: 'gsw',
        tone: 'conversational',
        provider: 'demo',
      });
    expect(gswRes.status).toBe(200);
    expect(gswRes.body.segments['seg-1'].translatedText).toContain('gsw');
  });

  it('POST /api/summarize returns 400 when unconfigured external provider is requested', async () => {
    const res = await request(app)
      .post('/api/summarize')
      .send({
        transcript: DEMO_MEETING.transcript,
        provider: 'openai',
      });
    // Unless OPENAI_API_KEY is set in test env, it should fail cleanly with 400 PROVIDER_NOT_CONFIGURED
    if (!process.env.OPENAI_API_KEY) {
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('PROVIDER_NOT_CONFIGURED');
    }
  });

  it('POST /api/actions extracts action items and returns 400 on empty transcript', async () => {
    const bad = await request(app).post('/api/actions').send({ transcript: [] });
    expect(bad.status).toBe(400);

    const res = await request(app)
      .post('/api/actions')
      .send({ transcript: DEMO_MEETING.transcript, provider: 'demo' });
    expect(res.status).toBe(200);
    expect(res.body.actionItems.length).toBeGreaterThan(0);
  });

  it('POST /api/analyze returns speaker turns and word count', async () => {
    const res = await request(app)
      .post('/api/analyze')
      .send({ transcript: DEMO_MEETING.transcript, provider: 'demo' });
    expect(res.status).toBe(200);
    expect(res.body.wordCount).toBeGreaterThan(50);
    expect(res.body.speakerTurns['Elena Rostova']).toBe(2);
  });

  it('POST /api/translate/notes translates structured notes into Hindi', async () => {
    const res = await request(app)
      .post('/api/translate/notes')
      .send({
        notes: DEMO_MEETING.notes,
        targetLanguage: 'hi',
        tone: 'business_professional',
        provider: 'demo',
      });
    expect(res.status).toBe(200);
    expect(res.body.notes.executiveSummary).toContain('Q1');
  });

  it('POST /api/transcribe handles multipart audio upload and 400 when missing', async () => {
    const missing = await request(app).post('/api/transcribe');
    expect(missing.status).toBe(400);

    const res = await request(app)
      .post('/api/transcribe')
      .field('languageHint', 'en')
      .field('provider', 'demo')
      .attach('audio', Buffer.from('fake-webm-audio-bytes'), {
        filename: 'test.webm',
        contentType: 'audio/webm',
      });
    expect(res.status).toBe(200);
    expect(res.body.segments.length).toBe(1);
    expect(res.body.detectedLanguage).toBe('en');
  });

  it('POST /api/summarize uses "Not specified" when deadlines are absent', async () => {
    const res = await request(app)
      .post('/api/summarize')
      .send({
        title: 'Quick Chat',
        transcript: [
          {
            id: 's1',
            startTimeSec: 0,
            endTimeSec: 5,
            timestamp: '00:00',
            speaker: 'Speaker 1',
            text: 'We chatted about general ideas today.',
          },
        ],
        provider: 'demo',
      });
    expect(res.status).toBe(200);
    expect(res.body.notes.deadlines).toContain('Not specified');
  });
});
