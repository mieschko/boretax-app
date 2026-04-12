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
import { Record, RecordFilter } from '../interfaces/record.interface';
import { DocumentData } from '@angular/fire/compat/firestore';

export interface PaginatedRecords {
  records: Record[];
  lastVisible: QueryDocumentSnapshot | null;
}

export interface RecordsResult {
  data: Record[];
  lastVisible: QueryDocumentSnapshot<DocumentData> | null;
}

@Injectable({
  providedIn: 'root',
})
export class RecordService {
  private firestore = inject(Firestore);
  private collectionName = 'records';

  private paginationLimit = 5;

  private buildConstraints(filters: RecordFilter): QueryConstraint[] {
    const constraints: QueryConstraint[] = [];

    // if (filters.fullName) {
    //   constraints.push(where('fullName', 'in', filters.fullName));
    // }

    if (filters.company) {
      constraints.push(where('category', '==', filters.company));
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

  getRecords(): Observable<Record[]> {
    const q = query(collection(this.firestore, this.collectionName), orderBy('date', 'desc'));
    return collectionData(q, { idField: 'id' }) as Observable<Record[]>;
  }

  getFilteredRecords(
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
          ...(doc.data() as Omit<Record, 'id'>),
          id: doc.id,
        })) as Record[];

        const newLastVisible = docs[this.paginationLimit - 1] ?? null;

        return {
          data,
          lastVisible: newLastVisible,
        };
      }),
    );
  }

  getPaginatedRecords(
    pageSize: number,
    lastVisibleDoc: QueryDocumentSnapshot | null = null,
  ): Observable<PaginatedRecords> {
    const recordsCol = collection(this.firestore, this.collectionName);

    let q;
    if (lastVisibleDoc) {
      q = query(recordsCol, orderBy('date', 'desc'), startAfter(lastVisibleDoc), limit(pageSize));
    } else {
      q = query(recordsCol, orderBy('date', 'desc'), limit(pageSize));
    }

    return from(getDocs(q)).pipe(
      map((snapshot) => {
        console.log('snapshot', snapshot);
        const records = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Record);
        const lastVisible =
          snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;
        return { records, lastVisible };
      }),
    );
  }

  getRecordById(id: string): Observable<Record | undefined> {
    const recordDoc = doc(this.firestore, this.collectionName, id);
    return docData(recordDoc, { idField: 'id' }) as Observable<Record | undefined>;
  }

  addRecord(record: Omit<Record, 'id'>): Observable<string> {
    return from(addDoc(collection(this.firestore, this.collectionName), record)).pipe(
      tap((next) => console.log('Record added', next)),
      map((ref) => ref.id),
    );
  }

  updateRecord(record: Record): Observable<void> {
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
