import { DocumentType } from '../enums/document-type.enum';
import { PaymentMethod } from '../enums/payment-method.enum';

import { Currency } from '../enums/currency.enum';

export interface CustomerVisitRecord {
  id: string;
  date: string; // ISO string for UTC Date
  firstName: string;
  lastName: string;
  _firstName: string;
  _lastName: string;
  created: {
    by: string;
    at: string;
  }
  edited?: {
    by: string;
    at: string;
  }
  company?: string;
  _company?: string;
  documents: DocumentType[];
  whatDone: string;
  payment: {
    method: PaymentMethod;
    amount: number;
    currency: Currency;
  };
  changes: {
    prevValue: Partial<CustomerVisitRecord>;
    newValue: Partial<CustomerVisitRecord>;
  }
}

export type DateRangePreset = 'current-month' | 'last-month' | 'custom' | 'all';

export interface RecordFilter {
  firstName?: string;
  lastName?: string;
  company?: string;
  datePreset?: DateRangePreset;
  startDate?: string;
  endDate?: string;
}
