import { inject, Injectable } from '@angular/core';
import { Firestore, collection, collectionData, doc, setDoc, deleteDoc, addDoc, docData } from '@angular/fire/firestore';
import { from, map, Observable } from 'rxjs';
import { Record } from '../interfaces/record.interface';

@Injectable({
  providedIn: 'root'
})
export class RecordService {
  private firestore = inject(Firestore);
  private collectionName = 'records';

  getRecords(): Observable<Record[]> {
    return collectionData(collection(this.firestore, this.collectionName), { idField: 'id' }) as Observable<Record[]>;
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
