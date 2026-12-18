export interface StoreForm {
  name: string;
  city: string;
  state: string;
  address: string;
  pinCode: string;
  isActive?: boolean;
  whatsappLink?: string;
  googleMapsLink?: string;
}

export interface Store {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  pinCode: string;
  country: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
