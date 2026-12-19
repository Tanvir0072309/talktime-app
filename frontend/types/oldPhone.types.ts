// types/oldPhone.types.ts

/** =========================
 *  Server (DB/API) entities
 *  ========================= */
export interface OldPhone {
  id: number;
  brand: string;
  model: string;
  photos: string[];
  createdAt: string;
  updatedAt: string;
  ram: string | null;
  imei: string | null;
  color: string | null;
  isPurchased: boolean;
  storage: string | null;
  comment: string | null;
  condition: string | null;
  basePrice: number | null;
  pricingMin: number | null;
  pricingMax: number | null;
  accessories: string | null; // persisted as JSON string on server
  finalPurchasePrice: number;
  purchasedAt: string | null;
  cashifyForm1: string | null; // persisted as JSON string on server
  cashifyForm2: string | null; // persisted as JSON string on server
  cashifyForm3: string | null; // persisted as JSON string on server
  cashifyForm4: string | null; // persisted as JSON string on server
  cashifyPrice: number | null;
  paymentProof: string | null;
  purchaseReceipt: string | null;
  store: { id: number; name: string };
  addedBy: { id: number; name: string };
  boughtBy: { id: number; name: string } | null;
  customer: { id: number; name: string } | null;
  purchaseStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface CashifyForm1Data {
  brand: string;
  color: string;
  series: string;
  variant: { ram: string; storage: string };
}

export interface CashifyForm2Data {
  calls: boolean;
  touch: boolean;
  originalScreen: boolean;
}

export interface CashifyForm3Data {
  screenCracked?: { option: string };
  scratchesDents?: { scratches: string; dents: string };
  panelMissing?: { panelCondition: string; bentScreen: string };
  linesSpots?: { deadPixels: string; lines: string; discoloration: string };
}

export type CashifyForm4Data = Record<string, boolean>;

export interface AccessoriesData {
  usb: boolean;
  box: boolean;
  charger: boolean;
}

/**
 * The shape used by your React UI across steps.
 * (This replaces the old "simple" UI type where cashifyForm* were strings.)
 */
export interface OldPhoneFormData {
  ram?: string;
  imei?: string;
  brand: string;
  model: string;
  color?: string;
  storage?: string;
  photos: string[];
  condition?: string;

  // forms
  storeId: string; // input as string; convert at submit
  basePrice?: string; // input as string; convert at submit
  customerId?: string; // input as string; convert at submit
  cashifyPrice?: string; // input as string; convert at submit

  paymentProof?: string;
  accessories?: AccessoriesData;
  cashifyForm1?: CashifyForm1Data;

  cashifyForm2?: CashifyForm2Data;
  cashifyForm3?: CashifyForm3Data;
  cashifyForm4?: CashifyForm4Data;
  purchaseReceipt?: string[] | string; // input as array or single string; convert at submit
}

/** =========================
 *  Payload helpers (optional)
 *  ========================= */

/**
 * If your API wants objects for forms, keep them as-is.
 * If your API wants JSON strings for forms, enable stringify flags.
 */
export type OldPhoneApiPayload = {
  // primitives
  imei?: string;
  brand: string;
  model: string;
  color?: string;
  storage?: string;
  ram?: string;
  condition?: string;
  photos: string[];

  // forms
  cashifyForm1?: CashifyForm1Data | string;
  cashifyForm2?: CashifyForm2Data | string;
  cashifyForm3?: CashifyForm3Data | string;
  cashifyForm4?: CashifyForm4Data | string;
  accessories?: AccessoriesData | string;

  // numerics
  cashifyPrice?: number;
  customerId?: number;
  basePrice?: number;
  storeId: number;

  purchaseReceipt?: string;
  paymentProof?: string;
};

export function toApiPayload(form: OldPhoneFormData, opts?: { stringifyNested?: boolean }): OldPhoneApiPayload {
  const s = !!opts?.stringifyNested;
  const sIf = <T>(v: T | undefined): T | string | undefined =>
    v == null ? undefined : s ? JSON.stringify(v) : (v as T);

  return {
    accessories: sIf(form.accessories),
    basePrice: form.basePrice ? Number(form.basePrice) : undefined,
    brand: form.brand,
    cashifyForm1: sIf(form.cashifyForm1),
    cashifyForm2: sIf(form.cashifyForm2),
    cashifyForm3: sIf(form.cashifyForm3),
    cashifyForm4: sIf(form.cashifyForm4),
    cashifyPrice: form.cashifyPrice ? Number(form.cashifyPrice) : undefined,

    color: form.color || undefined,
    condition: form.condition || undefined,
    customerId: form.customerId ? Number(form.customerId) : undefined,
    imei: form.imei || undefined,
    model: form.model,

    paymentProof: form.paymentProof || undefined,
    photos: form.photos ?? [],
    purchaseReceipt: Array.isArray(form.purchaseReceipt)
      ? form.purchaseReceipt.find(uri => !!uri?.trim())
      : form.purchaseReceipt || undefined,
    ram: form.ram || undefined,

    storage: form.storage || undefined,
    storeId: Number(form.storeId),
  };
}
