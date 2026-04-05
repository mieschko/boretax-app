import { inject, Injectable } from '@angular/core';
import { Firestore, collection, collectionData } from '@angular/fire/firestore';
import { Observable, of, delay } from 'rxjs';
import { Record } from '../interfaces/record.interface';

@Injectable({
  providedIn: 'root'
})
export class RecordService {
  private firestore = inject(Firestore);
  private collectionName = 'records';

  getRecords(): Observable<Record[]> {
    // Symulacja połączenia z API Firebase (Firestore)
    // W rzeczywistości użylibyśmy: return collectionData(collection(this.firestore, this.collectionName)) as Observable<Record[]>;
    
    return of(this.generateMockRecords()).pipe(delay(500));
  }

  private generateMockRecords(): Record[] {
    const records: Record[] = [];
    const firstNames = ['Jan', 'Anna', 'Piotr', 'Maria', 'Krzysztof', 'Katarzyna', 'Marek', 'Magda', 'Tomasz', 'Agnieszka'];
    const lastNames = ['Kowalski', 'Nowak', 'Wiśniewski', 'Wójcik', 'Kowalczyk', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Woźniak'];
    const taskDescriptions = [
      'Kompleksowe rozliczenie podatku dochodowego od osób fizycznych za rok ubiegły, uwzględniające wszystkie przysługujące ulgi i odliczenia, w tym ulgę na dzieci oraz darowizny na cele pożytku publicznego.',
      'Profesjonalna konsultacja w zakresie optymalizacji podatkowej dla małych i średnich przedsiębiorstw, skupiająca się na wyborze najkorzystniejszej formy opodatkowania w bieżącym roku podatkowym.',
      'Pełna obsługa procesu rejestracji nowej spółki z ograniczoną odpowiedzialnością w Krajowym Rejestrze Sądowym, przygotowanie umowy spółki oraz wszystkich niezbędnych formularzy do urzędu skarbowego.',
      'Szczegółowy audyt dokumentacji kadrowo-płacowej firmy, weryfikacja poprawności naliczania składek ZUS oraz zaliczek na podatek dochodowy od pracowników, przygotowanie raportu z zaleceniami.',
      'Bieżące doradztwo podatkowe w zakresie podatku VAT, analiza transakcji wewnątrzwspólnotowych, pomoc w sporządzaniu deklaracji VAT-7 oraz plików JPK_V7, weryfikacja statusu kontrahentów.'
    ];
    const paymentMethods = ['Karta', 'Przelew', 'Gotówka', 'BLIK'];
    const documentTypes = ['PIT', 'VAT', 'CIT', 'ZUS', 'REGON', 'KRS', 'Upoważnienie', 'Wniosek', 'Faktura', 'Umowa', 'Aneks', 'Zaświadczenie'];

    for (let i = 1; i <= 20; i++) {
      // Losowanie od 1 do 6 dokumentów
      const docCount = Math.floor(Math.random() * 6) + 1;
      const selectedDocs = [];
      const tempDocs = [...documentTypes];
      for (let j = 0; j < docCount; j++) {
        const randomIndex = Math.floor(Math.random() * tempDocs.length);
        selectedDocs.push(tempDocs.splice(randomIndex, 1)[0]);
      }

      records.push({
        id: `rec-${i}`,
        date: new Date(2024, 0, i).toISOString(),
        firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
        lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
        documents: selectedDocs,
        whatDone: taskDescriptions[Math.floor(Math.random() * taskDescriptions.length)].substring(0, 200),
        payment: {
          method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
          amount: Math.floor(Math.random() * 1000 + 50)
        }
      });
    }
    return records;
  }
}
