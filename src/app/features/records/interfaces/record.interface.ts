import { DocumentType } from '../enums/document-type.enum';
import { PaymentMethod } from '../enums/payment-method.enum';

import { Currency } from '../enums/currency.enum';

export interface Record {
  id: string;
  date: string; // ISO string for UTC Date
  fullName: string;
  company?: string;
  documents: DocumentType[];
  whatDone: string;
  payment: {
    method: PaymentMethod;
    amount: number;
    currency: Currency;
  };
}

export type DateRangePreset = 'current-month' | 'last-month' | 'custom' | 'all';

export interface RecordFilter {
  fullName?: string;
  company?: string;
  datePreset?: DateRangePreset;
  startDate?: string;
  endDate?: string;
}
