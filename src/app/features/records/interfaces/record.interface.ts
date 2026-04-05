export interface Record {
  id: string;
  date: string; // ISO string for UTC Date
  firstName: string;
  lastName: string;
  documents: string[];
  whatDone: string;
  payment: {
    method: string;
    amount: number;
  };
}
