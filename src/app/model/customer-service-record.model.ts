import { DocumentType } from '../features/records/enums/document-type.enum';

export interface CustomerServiceRecord {
  id: string;
  date: string; // ISO string for UTC Date
  firstName: string;
  lastName: string;
  documents: DocumentType[];
  whatDone: string;
  payment: {
    method: string;
    amount: number;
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