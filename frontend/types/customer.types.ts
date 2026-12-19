export enum CustomerRole {
  CUSTOMER = 'CUSTOMER',
  DEALER = 'DEALER',
}

export type PreferredPaymentMethod = 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'CASH' | 'NET_BANKING' | 'EMI' | 'OTHER';

export interface Customer {
  id: number;
  name: string;
  city: string;
  email: string;
  state: string;
  address: string;
  pinCode: string;
  country: string;
  district: string;
  createdAt: string;
  updatedAt: string;
  role: CustomerRole;
  phoneNumber: string;
  hasWonLead?: boolean;
  hasOpenLead?: boolean;
  hasLostLead?: boolean;
  leadOwnerIds?: number[];
  panCardNumber: string | null;
  lastActivityAt?: string | null;
  aadharCardNumber: string | null;
  panCardImageUrl: string[] | null;
  convertedFromLeadAt?: string | null;
  aadharCardImageUrl: string[] | null;
  preferredPaymentBank?: string | null;
  preferredPaymentMethod?: PreferredPaymentMethod | null;
}

export interface CustomerDetails extends Customer {
  lastInteraction?: string | null;
  activities?: {
    createdAt: string;
  }[];
  identity: {
    aadharNumber: string;
    panCardNumber: string;
    createdAt: string;
  } | null;
  sales: {
    id: number;
    totalPrice: number;
    paymentMethod: string;
    quantity: number;
    inventoryType: string;
    inventoryId: number;
    createdAt: string;
  }[];
  leads: {
    id: number;
    inventoryType: string;
    inventoryId: number;
    brand: string;
    model: string;
    status: string;
    pipelineStage?: string | null;
    leadSource?: string | null;
    ownerId?: number | null;
    nextFollowUp?: string | null;
    createdAt: string;
  }[];
}

/** Extended to include identity text + local image URIs (for upload) */
export interface CustomerFormData {
  name: string;
  city: string;
  email: string;
  state: string;
  address: string;
  pinCode: string;
  country: string;
  district: string;
  role: CustomerRole;
  phoneNumber: string;
  preferredPaymentBank?: string;
  preferredPaymentMethod?: PreferredPaymentMethod;

  // NEW
  panCardNumber?: string;
  aadharCardNumber?: string;
  /** Local device URIs before upload */
  panCardImageUris: string[];
  aadharCardImageUris: string[];
}
