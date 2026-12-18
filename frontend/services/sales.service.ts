import type { BulkSaleRequest } from '@/types/sale.types';
import type { RequestConfig, RequestOptions } from '@/services/core/types';

import { createCrudService } from '@/services/core/request';

const crud = createCrudService('Sales request failed');

const salesService = {
  ...crud,
  addCustomer: <TResponse = any>(payload: unknown, config?: RequestConfig, options?: RequestOptions) =>
    crud.post<TResponse>('/customers/add', payload, config, {
      ...(options || {}),
      context: { action: 'Create customer failed', endpoint: '/customers/add' },
    }),
  bulkAdd: <TResponse = any>(payload: BulkSaleRequest, config?: RequestConfig, options?: RequestOptions) =>
    crud.post<TResponse>('/sales/bulk-add', payload, config, {
      ...(options || {}),
      context: { action: 'Create sale failed', endpoint: '/sales/bulk-add' },
    }),
  list: <TResponse = any>(params?: Record<string, unknown>, options?: RequestOptions) =>
    crud.get<TResponse>(
      '/sales',
      { params },
      { ...(options || {}), context: { action: 'Load sales failed', endpoint: '/sales' } },
    ),
  listCustomers: <TResponse = any>(params?: Record<string, unknown>, options?: RequestOptions) =>
    crud.get<TResponse>(
      '/customers',
      { params },
      {
        ...(options || {}),
        context: { action: 'Load customers failed', endpoint: '/customers' },
      },
    ),
};

export default salesService;
