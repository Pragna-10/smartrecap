import { describe, expect, it, vi, afterEach } from 'vitest';
import { apiClient, ApiClientError } from '../src/services/apiClient';

describe('apiClient', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('parses JSON response on 200 OK', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify({ ok: true, service: 'smartrecap-backend', usage: { tokensUsedToday: 0, dailyLimit: 500000 } }),
      })
    );

    const res = await apiClient.checkHealth('http://localhost:4310');
    expect(res.ok).toBe(true);
    expect(res.service).toBe('smartrecap-backend');
  });

  it('throws ApiClientError with status and code on 4xx/5xx API error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        text: async () => JSON.stringify({ error: 'Missing key', code: 'MISSING_API_KEY' }),
      })
    );

    await expect(apiClient.checkHealth('http://localhost:4310')).rejects.toMatchObject({
      name: 'ApiClientError',
      statusCode: 400,
      code: 'MISSING_API_KEY',
    });
  });

  it('throws BACKEND_UNREACHABLE when fetch rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')));
    await expect(apiClient.checkHealth('http://localhost:4310')).rejects.toBeInstanceOf(
      ApiClientError
    );
  });
});
