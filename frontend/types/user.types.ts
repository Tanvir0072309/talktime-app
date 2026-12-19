export interface UserForm {
  name: string;
  city: string;
  email: string;
  state: string;
  address: string;
  pinCode: string;
  isActive: boolean;
  panNumber?: string;
  phoneNumber: string;
  dateOfBirth: string;
  aadharNumber?: string;
  panCardImage?: string;
  storeId: string | null;
  profilePicture: string;
  aadharImage?: string[];
  storeName?: string | null;
  panCardNumber?: string | null;
  role: 'ADMIN' | 'EMPLOYEE' | 'STORE_MANAGER';
}

export interface User {
  id: number;
  name: string;
  email: string;
  city?: string;
  state?: string;
  address?: string;
  pinCode?: string;
  isActive: boolean;
  panNumber?: string;
  phoneNumber: string;
  dateOfBirth?: string;
  aadharNumber?: string;
  panCardImage?: string;
  aadharImage?: string[];
  storeId?: string | null;
  profilePicture?: string;
  storeName?: string | null;
  aadharCardImage?: string[];
  panCardNumber?: string | null;
  role: 'ADMIN' | 'EMPLOYEE' | 'STORE_MANAGER';
}
