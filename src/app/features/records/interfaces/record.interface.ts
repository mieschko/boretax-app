import { DocumentType } from '../enums/document-type.enum';

export interface Record {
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
