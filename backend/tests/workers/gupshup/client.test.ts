import { describe, it, expect, jest, beforeEach } from '@jest/globals';

import { GupShupClient } from '../../../src/workers/gupshup/gupshupClient.js';
import { GupShupConfig } from '../../../src/workers/gupshup/gupshupTypes.js';

// Mock global fetch
const fetchMock = jest.fn<typeof fetch>();
global.fetch = fetchMock;

describe('GupShupClient', () => {
  const mockConfig: GupShupConfig = {
    storeId: 1,
    apiKey: 'test-api-key',
    sourceNumber: '919876543210',
    appName: 'TestApp',
  };

  let client: GupShupClient;

  beforeEach(() => {
    client = new GupShupClient(mockConfig);
    fetchMock.mockClear();
  });

  it('should format Indian numbers correctly', async () => {
    fetchMock.mockResolvedValue(Response.json({ status: 'submitted', messageId: 'msg-123' }));

    await client.sendTemplate('9876543210', 'test_template', []);

    // Check that destination param in formData is formatted
    const callArgs = fetchMock.mock.calls[0];
    const formData = callArgs[1]?.body as URLSearchParams;
    expect(formData.get('destination')).toBe('919876543210');
  });

  it('should send template message successfully', async () => {
    fetchMock.mockResolvedValue(Response.json({ status: 'submitted', messageId: 'msg-123' }));

    const result = await client.sendTemplate('919876543210', 'welcome_msg', ['John']);

    expect(result.success).toBe(true);
    expect(result.messageId).toBe('msg-123');
  });

  it('should handle API errors', async () => {
    fetchMock.mockResolvedValue(new Response('Unauthorized', { status: 401 }));

    const result = await client.sendTemplate('919876543210', 'test', []);

    expect(result.success).toBe(false);
    expect(result.error).toContain('GupShup Error: 401 - Unauthorized');
  });
});
