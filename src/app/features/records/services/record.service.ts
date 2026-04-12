import { inject, Injectable } from '@angular/core';
import {
  addDoc,
  collection,
  collectionData,
  collectionSnapshots,
  deleteDoc,
  doc,
  docData,
  Firestore,
  getDocs,
  limit,
  orderBy,
  query,
  QueryConstraint,
  QueryDocumentSnapshot,
  setDoc,
  startAfter,
  where,
} from '@angular/fire/firestore';
import { from, map, Observable, tap } from 'rxjs';
import { CustomerVisitRecord, RecordFilter } from '../interfaces/record.interface';
import { DocumentData } from '@angular/fire/compat/firestore';

export interface PaginatedRecords {
  records: CustomerVisitRecord[];
  lastVisible: QueryDocumentSnapshot | null;
}

export interface RecordsResult {
  data: CustomerVisitRecord[];
  lastVisible: QueryDocumentSnapshot<DocumentData> | null;
}

export const CUSTORMER_VISIT_RECORDS_COLLECTION = 'customer_visit_records';

@Injectable({
  providedIn: 'root',
})
export class RecordService {
  private firestore = inject(Firestore);
  private collectionName = CUSTORMER_VISIT_RECORDS_COLLECTION;

  private paginationLimit = 50;

  private buildConstraints(filters: RecordFilter): QueryConstraint[] {
    const constraints: QueryConstraint[] = [];

    if (filters.firstName) {
      constraints.push(where('_firstName', '==', filters.firstName.trim().toLowerCase()));
    }
    if (filters.lastName) {
      constraints.push(where('_lastName', '==', filters.lastName.trim().toLowerCase()));
    }

    if (filters.company) {
      constraints.push(where('_company', '==', filters.company));
    }

    if (filters.startDate) {
      constraints.push(where('date', '>=', filters.startDate));
    }

    if (filters.endDate) {
      constraints.push(where('date', '<=', filters.endDate));
    }

    constraints.push(orderBy('date', 'desc'));
    constraints.push(limit(this.paginationLimit));

    return constraints;
  }

  getRecords(filters: RecordFilter): Observable<CustomerVisitRecord[]> {
    const queryConstraints = this.buildConstraints(filters);
    const q = query(collection(this.firestore, this.collectionName), ...queryConstraints);
    return collectionData(q, { idField: 'id' }) as Observable<CustomerVisitRecord[]>;
  }

  getFilteredPaginatedRecords(
    filters: RecordFilter,
    lastVisible?: QueryDocumentSnapshot<DocumentData> | null,
  ): Observable<RecordsResult> {
    const queryConstraints = this.buildConstraints(filters);

    const q = lastVisible
      ? query(
          collection(this.firestore, this.collectionName),
          ...queryConstraints,
          startAfter(lastVisible),
        )
      : query(collection(this.firestore, this.collectionName), ...queryConstraints);

    return collectionSnapshots(q).pipe(
      map((docs) => {
        const data = docs.map((doc) => ({
          ...(doc.data() as Omit<CustomerVisitRecord, 'id'>),
          id: doc.id,
        })) as CustomerVisitRecord[];

        const newLastVisible = docs[this.paginationLimit - 1] ?? null;

        return {
          data,
          lastVisible: newLastVisible,
        };
      }),
    );
  }

  getRecordById(id: string): Observable<CustomerVisitRecord | undefined> {
    const recordDoc = doc(this.firestore, this.collectionName, id);
    return docData(recordDoc, { idField: 'id' }) as Observable<CustomerVisitRecord | undefined>;
  }

  addRecord(record: Omit<CustomerVisitRecord, 'id'>): Observable<string> {
    return from(addDoc(collection(this.firestore, this.collectionName), record)).pipe(
      tap((next) => console.log('Record added', next)),
      map((ref) => ref.id),
    );
  }

  updateRecord(record: CustomerVisitRecord): Observable<void> {
    const { id, ...data } = record;
    return from(setDoc(doc(this.firestore, this.collectionName, id), data)).pipe(
      tap((next) => console.log('Record updated', next)),
    );
  }

  deleteRecord(id: string): Observable<void> {
    return from(deleteDoc(doc(this.firestore, this.collectionName, id))).pipe(
      tap((next) => console.log('Record deleted', next)),
    );
  }
}
