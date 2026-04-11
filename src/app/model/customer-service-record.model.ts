import { DocumentType } from '../features/records/enums/document-type.enum';
import { PaymentMethod } from '../features/records/enums/payment-method.enum';

import { Currency } from '../features/records/enums/currency.enum';

export interface CustomerServiceRecord {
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

export interface CustomerServiceRecordWithEditHistory extends CustomerServiceRecord {
  editHistory: CustomerServiceRecordHistoryEntry[];
}

export interface CustomerServiceRecordHistoryEntry {
  editedAt: string; // ISO string for UTC Date
  editedBy: string;
  changes: {
    prevValue: CustomerServiceRecord;
    newValue: CustomerServiceRecord;
  }
}