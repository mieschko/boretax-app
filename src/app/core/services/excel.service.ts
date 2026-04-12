import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx-js-style';
import { CustomerVisitRecord } from '../../features/records/interfaces/record.interface';

@Injectable({
  providedIn: 'root'
})
export class ExcelService {

  exportRecordsToExcel(records: CustomerVisitRecord[], fileName: string = 'records.xlsx'): void {
    // Przygotowanie danych do formatu płaskiego (Excel nie lubi zagnieżdżonych obiektów/tablic)
    const dataToExport = records.map(record => ({
      // 'ID': record.id,
      'Data': new Date(record.date).toLocaleString('pl-PL'),
      'Klient': `${record.firstName} ${record.lastName}`,
      'Firma': record.company || '',
      'Dokumenty': record.documents.join(', '),
      'Co zrobiono': record.whatDone,
      'Metoda płatności': record.payment.method,
      'Kwota': record.payment.amount,
      'Waluta': record.payment.currency,
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);

    // Włączenie zawijania tekstu dla kolumn, które tego wymagają (np. "Co zrobiono")
    // Oraz ustawienie wyśrodkowania (wymaga biblioteki obsługującej style, np. xlsx-js-style)
    // W standardowym XLSX (Community) style są ograniczone, ale możemy dodać s: { alignment: { wrapText: true, vertical: 'center', horizontal: 'center' } }
    // Jeśli używana jest wersja Pro lub paczka ze stylami.
    
    // Iterujemy po wszystkich komórkach, aby dodać zawijanie i wyśrodkowanie
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
    for (let R = range.s.r; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
        if (!worksheet[cellAddress]) continue;
        
        // Dodajemy style do komórki
        worksheet[cellAddress].s = {
          alignment: {
            wrapText: true,
            vertical: 'center',
            horizontal: 'center'
          }
        };

        // Formatowanie waluty dla kolumny "Kwota (PLN)" (kolumna H, indeks 7)
        if (C === 6 && R > 0) {
          worksheet[cellAddress].z = '#,##0.00';
        }

        // Pogrubienie nagłówka
        if (R === 0) {
          worksheet[cellAddress].s.font = { bold: true };
          worksheet[cellAddress].s.fill = { fgColor: { rgb: "F8F9FA" } };
        }
      }
    }
    
    // Ustawienie szerokości kolumn (wch - szerokość w znakach)
    worksheet['!cols'] = [
      // { wch: 10 }, // ID
      { wch: 20 }, // Data
      { wch: 25 }, // Klient
      { wch: 25 }, // Firma
      { wch: 40 }, // Dokumenty
      { wch: 60 }, // Co zrobiono
      { wch: 15 }, // Metoda płatności
      { wch: 12 }, // Kwota (PLN)
      { wch: 10 }, // Currency
    ];

    const workbook: XLSX.WorkBook = { 
      Sheets: { 'data': worksheet }, 
      SheetNames: ['data'] 
    };
    
    // Zapisanie pliku
    XLSX.writeFile(workbook, fileName);
  }
}
