import axios from 'axios';
/* eslint-disable @typescript-eslint/no-explicit-any */

// Sync Controller Tests
import * as syncController from '../../src/controllers/syncController';
import { prismaMock } from '../setup';
import { createMockRequest, createMockResponse } from '../utils/testHelpers';

// Mock axios
jest.mock('axios', () => ({
  get: jest.fn().mockResolvedValue({
    data: {
      data: [{ id: '1', brand: 'Apple', model: 'iPhone 15' }],
    },
  }),
}));

describe('SyncController', () => {
  describe('syncInventory', () => {
    it('should sync inventory and return 200', async () => {
      const req = createMockRequest({
        query: { storeId: '1' },
      });
      const res = createMockResponse();
      const billing = jest.mocked(axios.get);
      billing.mockResolvedValueOnce({
        data: [{ ITEM_ID: 7, BRAND: 'Test', STOCK_QTY: 4.5 }],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: { url: 'http://billing-api.test' },
      });
      prismaMock.rawInventory.findMany.mockResolvedValue([]);
      await syncController.syncInventory(req as any, res as any);
      expect(prismaMock.rawInventory.createMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: [expect.objectContaining({ itemID: 7, brand: 'Test', currentStock: 4 })],
        })
      );

      expect(res.status).toHaveBeenCalledWith(200);
    });

    it('should return 500 on sync error', async () => {
      const req = createMockRequest({ query: {} });
      const res = createMockResponse();

      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const axios = require('axios');
      axios.get.mockRejectedValue(new Error('Network error'));

      await syncController.syncInventory(req as any, res as any);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('syncSales', () => {
    it('should sync sales and return 200', async () => {
      const req = createMockRequest({
        query: { storeId: '1' },
      });
      const res = createMockResponse();
      const billing = jest.mocked(axios.get);
      billing.mockResolvedValueOnce({
        data: [{ ITEM_ID: 7, ENTRY_TIME: '2025-01-01T00:00:00Z', AMOUNT: 100 }],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: { url: 'http://billing-api.test' },
      });
      prismaMock.rawSales.findMany.mockResolvedValue([]);
      await syncController.syncSales(req as any, res as any);
      expect(prismaMock.rawSales.createMany).toHaveBeenCalledWith(
        expect.objectContaining({ data: [expect.objectContaining({ itemID: 7, amount: 100 })] })
      );

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });
});
