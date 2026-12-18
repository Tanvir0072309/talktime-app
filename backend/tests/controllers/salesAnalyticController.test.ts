/* eslint-disable @typescript-eslint/no-explicit-any */

// Sales Analytic Controller Tests
import * as salesAnalyticController from '../../src/controllers/salesAnalyticController';
import { prismaMock } from '../setup';
import { createMockRequest, createMockResponse } from '../utils/testHelpers';

describe('SalesAnalyticController', () => {
  describe('getTotalSales', () => {
    it('should return total sales stats', async () => {
      const req = createMockRequest({
        query: { startDate: '2024-01-01', endDate: '2024-12-31' },
      });
      const res = createMockResponse();

      prismaMock.sale.findMany.mockResolvedValue([
        {
          id: 1,
          storeId: 1,
          inventoryType: 'OLD_PHONE',
          quantity: 1,
          totalPrice: 50000,
          createdAt: new Date('2024-06-15'),
        },
      ] as any);
      prismaMock.store.findMany.mockResolvedValue([{ id: 1, name: 'Test' }] as any);
      await salesAnalyticController.getTotalSales(req as any, res as any);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('getSalesTrends', () => {
    it('should return sales trends', async () => {
      const req = createMockRequest({
        query: { period: 'monthly' },
      });
      const res = createMockResponse();

      prismaMock.$queryRaw.mockResolvedValue([
        {
          year: 2024,
          month: 6,
          period: new Date('2024-06-15'),
          totalRevenue: 50000,
          totalSales: 1,
          totalQuantity: 1,
          inventoryType: 'OLD_PHONE',
        },
      ]);
      await salesAnalyticController.getSalesTrends(req as any, res as any);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('getSalesByMonth', () => {
    it('should return sales by month', async () => {
      const req = createMockRequest({
        query: { year: '2024' },
      });
      const res = createMockResponse();

      prismaMock.$queryRaw.mockResolvedValue([
        {
          year: 2024,
          month: 6,
          period: new Date('2024-06-15'),
          totalRevenue: 50000,
          totalSales: 1,
          totalQuantity: 1,
          inventoryType: 'OLD_PHONE',
        },
      ]);
      await salesAnalyticController.getSalesByMonth(req as any, res as any);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('getSalesByStore', () => {
    it('should return sales by store', async () => {
      const req = createMockRequest({ query: {} });
      const res = createMockResponse();

      prismaMock.sale.findMany.mockResolvedValue([
        {
          id: 1,
          storeId: 1,
          inventoryType: 'OLD_PHONE',
          quantity: 1,
          totalPrice: 50000,
          createdAt: new Date('2024-06-15'),
        },
      ] as any);
      prismaMock.store.findMany.mockResolvedValue([{ id: 1, name: 'Test' }] as any);
      await salesAnalyticController.getSalesByStore(req as any, res as any);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('getSalesByBrand', () => {
    it('should return sales by brand', async () => {
      const req = createMockRequest({
        params: { brandName: 'Apple' },
      });
      const res = createMockResponse();

      prismaMock.$transaction.mockResolvedValue([
        1,
        { _sum: { totalPrice: 50000 } },
        { _sum: { quantity: 1 } },
        [
          {
            id: 1,
            storeId: 1,
            inventoryType: 'OLD_PHONE',
            quantity: 1,
            totalPrice: 50000,
            createdAt: new Date('2024-06-15'),
          },
        ],
      ]);
      await salesAnalyticController.getSalesByBrand(req as any, res as any);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('getSalesByEmployee', () => {
    it('should return sales by employee', async () => {
      const req = createMockRequest({ query: {} });
      const res = createMockResponse();

      prismaMock.sale.groupBy.mockResolvedValue([
        { soldById: 1, _sum: { totalPrice: 200000 }, _count: { id: 30 } },
      ] as any);
      prismaMock.user.findMany.mockResolvedValue([{ id: 1, name: 'John Doe' }] as any);

      await salesAnalyticController.getSalesByEmployee(req as any, res as any);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('getSalesSummary', () => {
    it('should return sales summary', async () => {
      const req = createMockRequest({ query: {} });
      const res = createMockResponse();

      prismaMock.sale.groupBy.mockResolvedValue([
        { storeId: 1, _sum: { totalPrice: 50000, quantity: 1 }, _count: { id: 1 } },
      ] as any);
      prismaMock.store.findMany.mockResolvedValue([{ id: 1, name: 'Test' }] as any);
      await salesAnalyticController.getSalesSummary(req as any, res as any);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('getSalesByDate', () => {
    it('should return sales by date', async () => {
      const req = createMockRequest({
        query: { date: '2024-06-15' },
      });
      const res = createMockResponse();

      prismaMock.$transaction.mockResolvedValue([
        1,
        { _sum: { totalPrice: 50000 } },
        { _sum: { quantity: 1 } },
        [
          {
            id: 1,
            storeId: 1,
            inventoryType: 'OLD_PHONE',
            quantity: 1,
            totalPrice: 50000,
            createdAt: new Date('2024-06-15'),
          },
        ],
      ]);
      await salesAnalyticController.getSalesByDate(req as any, res as any);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });
});
