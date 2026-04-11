import { inject, Injectable } from '@angular/core';
import { 
  Firestore, 
  collection, 
  collectionData, 
  doc, 
  setDoc, 
  deleteDoc, 
  addDoc, 
  docData, 
  query, 
  orderBy, 
  limit, 
  startAfter, 
  QueryDocumentSnapshot,
  getDocs
} from '@angular/fire/firestore';
import { from, map, Observable } from 'rxjs';
import { Record } from '../interfaces/record.interface';

export interface PaginatedRecords {
  records: Record[];
  lastVisible: QueryDocumentSnapshot | null;
}

@Injectable({
  providedIn: 'root'
})
export class RecordService {
  private firestore = inject(Firestore);
  private collectionName = 'records';

  getRecords(): Observable<Record[]> {
    const q = query(collection(this.firestore, this.collectionName), orderBy('date', 'desc'));
    return collectionData(q, { idField: 'id' }) as Observable<Record[]>;
  }

  getPaginatedRecords(pageSize: number, lastVisibleDoc: QueryDocumentSnapshot | null = null): Observable<PaginatedRecords> {
    const recordsCol = collection(this.firestore, this.collectionName);
    
    let q;
    if (lastVisibleDoc) {
      q = query(recordsCol, orderBy('date', 'desc'), startAfter(lastVisibleDoc), limit(pageSize));
    } else {
      q = query(recordsCol, orderBy('date', 'desc'), limit(pageSize));
    }

    return from(getDocs(q)).pipe(
      map(snapshot => {
        const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Record));
        const lastVisible = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;
        return { records, lastVisible };
      })
    );
  }

  getRecordById(id: string): Observable<Record | undefined> {
    const recordDoc = doc(this.firestore, this.collectionName, id);
    return docData(recordDoc, { idField: 'id' }) as Observable<Record | undefined>;
  }

  addRecord(record: Omit<Record, 'id'>): Observable<string> {
    return from(addDoc(collection(this.firestore, this.collectionName), record)).pipe(
      map(ref => ref.id)
    );
  }

  updateRecord(record: Record): Observable<void> {
    const { id, ...data } = record;
    return from(setDoc(doc(this.firestore, this.collectionName, id), data));
  }

  deleteRecord(id: string): Observable<void> {
    return from(deleteDoc(doc(this.firestore, this.collectionName, id)));
  }
}
