import { RefObject } from 'react';
import { TextInput } from 'react-native';

export interface NewPhone {
  id: number;
  brand: string;
  model: string;
  baseRam: string;
  baseColor: string;
  basePrice: number;
  createdAt: string;
  updatedAt: string;
  totalStock: number;
  baseStorage: string;
  availability: boolean;
  baseVariantStock: string;
  basePhoto: string | null;
  phoneLink: string | null;
  store: { id: number; name: string };
  addedBy: { id: number; name: string };
  discount: {
    id: number;
    discountType: string;
    discountCardType: string | null;
    discountDuration: string | null;
    companyDiscount: number;
    shopDiscount: number;
  } | null;
}

export interface Variant {
  id?: number;
  ram: string;
  color: string;
  price: string;
  stock: string;
  storage: string;
  isBase: boolean;
  isActive?: boolean;
  discountId?: string;
  stockThreshold: string;
}

export interface PhoneDiscount {
  discountType?: string;
  shopDiscount?: string;
  companyDiscount?: string;
  discountCardType?: string;
  discountDuration?: string;
}

export interface PhoneSpec {
  os?: string;
  ram: string[];
  colors: string[];
  photos: string[];
  battery?: string;
  storage: string[];
  osVersion?: string;
  processor?: string;
  resolution?: string;
  screenType?: string;
  screenSize?: string;
  rearCamera?: string;
  frontCamera?: string;
  gamingPhone: boolean;
  refreshRate?: number | null;
  shopWarrantyPeriod?: number | null;
  companyWarrantyPeriod?: number | null;
}

export interface NewPhoneFormData {
  brand: string;
  model: string;
  baseRam: string;
  storeId: string;
  baseColor: string;
  basePrice: string;
  baseStorage: string;
  variants: Variant[];
  availability: boolean;
  baseVariantStock: string;
  basePhoto: string | undefined;
  phoneLink: string | undefined;
  discountId: string | undefined;
  baseVariantId: string | undefined;
  discount: {
    discountType: string | undefined;
    discountCardType: string | undefined;
    discountDuration: string | undefined;
    companyDiscount: string | undefined;
    shopDiscount: string | undefined;
  };
  spec: {
    ram: string[];
    storage: string[];
    colors: string[];
    photos: string[];
    resolution: string | undefined;
    screenType: string | undefined;
    screenSize: string | undefined;
    refreshRate: number | null;
    os: string | undefined;
    osVersion: string | undefined;
    battery: string | undefined;
    processor: string | undefined;
    frontCamera: string | undefined;
    rearCamera: string | undefined;
    gamingPhone: boolean;
    companyWarrantyPeriod: number | null;
    shopWarrantyPeriod: number | null;
  };
}
export interface PhoneInputRefs {
  model: RefObject<TextInput | null>;
  baseRam: RefObject<TextInput | null>;
  baseColor: RefObject<TextInput | null>;
  basePrice: RefObject<TextInput | null>;
  basePhoto: RefObject<TextInput | null>;
  phoneLink: RefObject<TextInput | null>;
  baseStorage: RefObject<TextInput | null>;
  baseVariantStock: RefObject<TextInput | null>;
}

export interface PhoneDetailsSectionProps {
  isEditMode?: boolean;
  errors: Partial<Record<keyof PhoneDetailsSectionProps['formData'], string>>;
  handleInputChange: (key: keyof PhoneDetailsSectionProps['formData'], value: string | boolean) => void;
  formData: {
    brand: string;
    model: string;
    baseRam: string;
    baseStorage: string;
    baseVariantStock: string;
    baseColor: string;
    basePrice: string;
    basePhoto: string | undefined;
    phoneLink: string | undefined;
    storeId: string;
    discountId?: string;
    availability?: boolean;
    baseVariantId?: string;
  };
  inputRefs?: {
    model?: React.RefObject<TextInput | null> | null;
    baseRam?: React.RefObject<TextInput | null> | null;
    baseStorage?: React.RefObject<TextInput | null> | null;
    baseVariantStock?: React.RefObject<TextInput | null> | null;
    baseColor?: React.RefObject<TextInput | null> | null;
    basePrice?: React.RefObject<TextInput | null> | null;
    basePhoto?: React.RefObject<TextInput | null> | null;
    phoneLink?: React.RefObject<TextInput | null> | null;
    discountId?: React.RefObject<TextInput | null> | null;
    baseVariantId?: React.RefObject<TextInput | null> | null;
  };
}

export interface DiscountSectionProps {
  handleDiscountChange: (key: keyof DiscountSectionProps['discount'], value: string) => void;
  discount: {
    discountType: string | undefined;
    discountCardType: string | undefined;
    discountDuration: string | undefined;
    companyDiscount: string | undefined;
    shopDiscount: string | undefined;
  };
}

export interface VariantInputRefs {
  ram: RefObject<TextInput | null>;
  color: RefObject<TextInput | null>;
  price: RefObject<TextInput | null>;
  stock: RefObject<TextInput | null>;
  storage: RefObject<TextInput | null>;
  stockThreshold: RefObject<TextInput | null>;
}

export interface VariantsSectionProps {
  variants: Variant[];
  isEditMode?: boolean;
  editVariant?: (index: number) => void;
  removeVariant: (index: number) => void;
  setVariantModalVisible: (visible: boolean) => void;
}

export interface VariantModalProps {
  visible: boolean;
  isEditMode?: boolean;
  currentVariant: Variant;
  addOrUpdateVariant: () => void;
  editingVariantIndex: number | null;
  setVariantModalVisible: (visible: boolean) => void;
  handleVariantChange: (key: keyof Variant, value: string | boolean) => void | void;
  inputRefs?: {
    ram?: React.RefObject<TextInput | null>;
    storage?: React.RefObject<TextInput | null>;
    color?: React.RefObject<TextInput | null>;
    price?: React.RefObject<TextInput | null>;
    stock?: React.RefObject<TextInput | null>;
    stockThreshold?: React.RefObject<TextInput | null>;
    discountId?: React.RefObject<TextInput | null>;
  };
}

export interface SpecificationsSectionProps {
  handleSpecChange: (
    key: keyof SpecificationsSectionProps['spec'],
    value: string | number | boolean | string[],
  ) => void;
  spec: {
    ram: string[];
    storage: string[];
    colors: string[];
    photos: string[];
    resolution: string | undefined;
    screenType: string | undefined;
    screenSize: string | undefined;
    refreshRate: number | null;
    os: string | undefined;
    osVersion: string | undefined;
    battery: string | undefined;
    processor: string | undefined;
    frontCamera: string | undefined;
    rearCamera: string | undefined;
    gamingPhone: boolean;
    companyWarrantyPeriod: number | null;
    shopWarrantyPeriod: number | null;
  };
}
