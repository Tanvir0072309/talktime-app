// types/discountRequest.types.ts

export enum InventoryType {
  NEW_PHONE = 'NEW_PHONE',
  OLD_PHONE = 'OLD_PHONE',
  OTHER_INVENTORY = 'OTHER_INVENTORY',
}

export enum DiscountStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  MODIFIED = 'MODIFIED',
}

export interface DiscountRequest {
  id: number;
  createdAt: string;
  inventoryId: number;
  customerName?: string;
  originalPrice: number;
  requestedPrice: number;
  status: DiscountStatus;
  inventoryType: InventoryType;
  store: { id: number; name: string };
  employee: { id: number; name: string };
}

export interface DiscountRequestDetails extends DiscountRequest {
  storeId: number;
  updatedAt: string;
  employeeId: number;
  discountId?: number;
  adminComment?: string;
  modifiedPrice?: number;
  phoneVariantId?: number;
  phoneVariant?: { id: number; ram: string; storage: string; color: string };
}

export interface DiscountRequestFormData {
  storeId: string;
  inventoryId: string;
  discountId?: string;
  customerName?: string;
  originalPrice: string;
  requestedPrice: string;
  phoneVariantId?: string;
  inventoryType: InventoryType;
}
