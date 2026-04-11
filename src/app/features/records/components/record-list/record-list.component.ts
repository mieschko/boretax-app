import { ChangeDetectionStrategy, Component, inject, signal, computed, OnInit, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { RecordService } from '../../services/record.service';
import { ExcelService } from '../../../../core/services/excel.service';
import { LoginService } from '../../../../auth/services/login.service';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Record, RecordFilter, DateRangePreset } from '../../interfaces/record.interface';
import { DocumentType } from '../../enums/document-type.enum';
import { PaymentMethod } from '../../enums/payment-method.enum';
import { Currency } from '../../enums/currency.enum';
import { RecordFormComponent } from '../record-form/record-form.component';
import { map, tap, debounceTime, startWith, BehaviorSubject, switchMap } from 'rxjs';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { QueryDocumentSnapshot } from '@angular/fire/firestore';

@Component({
  selector: 'app-record-list',
  standalone: true,
  imports: [CommonModule, RecordFormComponent, FormsModule, ReactiveFormsModule, DatePickerModule, Select],
  templateUrl: './record-list.component.html',
  styleUrl: './record-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RecordListComponent implements OnInit {
  private recordService = inject(RecordService);
  private excelService = inject(ExcelService);
  private loginService = inject(LoginService);
  private destroyRef = inject(DestroyRef);
  
  private pageSize = 20;
  private lastVisibleDoc: QueryDocumentSnapshot | null = null;
  
  records = signal<Record[]>([]);
  hasMore = signal(true);
  loading = signal(false);

  datePresets = [
    { label: 'Wszystko', value: 'all' },
    { label: 'Obecny miesiąc', value: 'current-month' },
    { label: 'Ostatni miesiąc', value: 'last-month' },
    { label: 'Zakres własny', value: 'custom' }
  ];

  // Still keep a version for export that fetches all or just current filtered
  // For now let's focus on the paginated view

  filterForm = new FormGroup({
    fullName: new FormControl('', { nonNullable: true }),
    company: new FormControl('', { nonNullable: true }),
    datePreset: new FormControl<DateRangePreset>('all', { nonNullable: true }),
    customDateRange: new FormControl<(Date | null)[] | null>(null)
  });

  resetFilters() {
    this.filterForm.reset({
      fullName: '',
      company: '',
      datePreset: 'all',
      customDateRange: null
    });
  }

  filter = signal<RecordFilter>({
    fullName: '',
    company: '',
    datePreset: 'all'
  });

  ngOnInit() {
    this.loadInitialRecords();

    this.filterForm.valueChanges.pipe(
      startWith(this.filterForm.value),
      debounceTime(200),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(values => {
      const { fullName, company, datePreset, customDateRange } = values;
      
      let startDate: string | undefined = undefined;
      let endDate: string | undefined = undefined;

      if (datePreset === 'custom' && customDateRange && customDateRange.length > 0) {
        const [start, end] = customDateRange;
        startDate = start ? start.toISOString() : undefined;
        endDate = end ? end.toISOString() : undefined;
      }

      this.filter.set({
        fullName: fullName || '',
        company: company || '',
        datePreset: datePreset || 'all',
        startDate,
        endDate
      });
    });
  }

  loadInitialRecords() {
    this.loading.set(true);
    this.lastVisibleDoc = null;
    this.recordService.getPaginatedRecords(this.pageSize, null).subscribe({
      next: (result) => {
        this.records.set(result.records);
        this.lastVisibleDoc = result.lastVisible;
        this.hasMore.set(result.records.length === this.pageSize);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading records:', err);
        this.loading.set(false);
      }
    });
  }

  loadMore() {
    if (this.loading() || !this.hasMore()) return;

    this.loading.set(true);
    this.recordService.getPaginatedRecords(this.pageSize, this.lastVisibleDoc).subscribe({
      next: (result) => {
        this.records.update(current => [...current, ...result.records]);
        this.lastVisibleDoc = result.lastVisible;
        this.hasMore.set(result.records.length === this.pageSize);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading more records:', err);
        this.loading.set(false);
      }
    });
  }

  filteredRecords = computed(() => {
    const allRecords = this.records();
    const currentFilter = this.filter();
    
    return allRecords.filter(record => {
      // Filter by fullName
      if (currentFilter.fullName && !record.fullName.toLowerCase().includes(currentFilter.fullName.toLowerCase())) {
        return false;
      }
      
      // Filter by company
      if (currentFilter.company && !record.company?.toLowerCase().includes(currentFilter.company.toLowerCase())) {
        return false;
      }
      
      // Filter by date
      const recordDate = new Date(record.date);
      const now = new Date();
      
      if (currentFilter.datePreset === 'current-month') {
        if (recordDate.getMonth() !== now.getMonth() || recordDate.getFullYear() !== now.getFullYear()) {
          return false;
        }
      } else if (currentFilter.datePreset === 'last-month') {
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        if (recordDate.getMonth() !== lastMonth.getMonth() || recordDate.getFullYear() !== lastMonth.getFullYear()) {
          return false;
        }
      } else if (currentFilter.datePreset === 'custom') {
        if (currentFilter.startDate) {
          const start = new Date(currentFilter.startDate);
          start.setHours(0, 0, 0, 0);
          if (recordDate < start) return false;
        }
        if (currentFilter.endDate) {
          const end = new Date(currentFilter.endDate);
          end.setHours(23, 59, 59, 999);
          if (recordDate > end) return false;
        }
      }
      
      return true;
    });
  });
  
  user = this.loginService.user;
  isAdmin = computed(() => this.user()?.role === 'admin');

  isFormOpen = signal(false);
  selectedRecord = signal<Record | null>(null);

  exportToExcel() {
    this.excelService.exportRecordsToExcel(this.filteredRecords(), 'lista-rekordow.xlsx');
  }

  onAdd() {
    this.selectedRecord.set(null);
    this.isFormOpen.set(true);
  }

  onEdit(recordId: string) {
    const record = this.records().find(r => r.id === recordId);
    if (record) {
      this.selectedRecord.set(record);
      this.isFormOpen.set(true);
    }
  }

  add100Records() {
    const firstNames = ['Jan', 'Adam', 'Piotr', 'Marek', 'Robert', 'Kamil', 'Tomasz', 'Grzegorz', 'Paweł', 'Michał'];
    const lastNames = ['Kowalski', 'Nowak', 'Zieliński', 'Woźniak', 'Dąbrowski', 'Kozłowski', 'Mazur', 'Kwiatkowski', 'Lewandowski', 'Wójcik'];
    const companies = ['Boretax Sp. z o.o.', 'Tech Solutions', 'Piekarnia "Złoty Chleb"', 'Auto Serwis Marek', 'Kwiaciarnia "Róża"', 'Lody Tradycyjne', 'Kancelaria Prawna', 'Sklep Spożywczy "Grosik"', 'Fryzjer "Styl"', 'Siłownia "Moc"'];
    const whatDones = ['PIT-37 rozliczenie roczne', 'ESt. Niemcy + PIT 36+ZG', 'Korekta PIT-a 2023', 'Dokumenty do Kindergeld - wniosek', 'Analiza dokumentów kosztowych', 'Zestawienie wyciągów bankowych', 'Rozliczenie dochodów z zagranicy', 'Przygotowanie dokumentów do Freistellung', 'Wsparcie przy kontroli skarbowej', 'Konsultacja podatkowa'];

    const docsEnum = Object.values(DocumentType);
    const paymentEnum = Object.values(PaymentMethod);
    const currencies = Object.values(Currency);

    for (let i = 0; i < 100; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const company = Math.random() > 0.3 ? companies[Math.floor(Math.random() * companies.length)] : '';
      const amount = Math.floor(Math.random() * 500) + 50;
      const currency = currencies[Math.floor(Math.random() * currencies.length)];
      const method = paymentEnum[Math.floor(Math.random() * paymentEnum.length)];
      const whatDone = whatDones[Math.floor(Math.random() * whatDones.length)];
      
      const numDocs = Math.floor(Math.random() * 4);
      const docs: DocumentType[] = [];
      for (let j = 0; j < numDocs; j++) {
        const doc = docsEnum[Math.floor(Math.random() * docsEnum.length)];
        if (!docs.includes(doc)) docs.push(doc);
      }

      // Losowa data z ostatnich 3 miesięcy
      const date = new Date();
      date.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
      date.setDate(date.getDate() - Math.floor(Math.random() * 90));

      const record: Omit<Record, 'id'> = {
        fullName: `${firstName} ${lastName}`,
        company,
        date: date.toISOString(),
        documents: docs,
        whatDone,
        payment: {
          amount,
          currency,
          method
        }
      };

      this.recordService.addRecord(record).subscribe({
        next: (id) => console.log(`Added record ${i + 1}/100 with ID: ${id}`),
        error: (err) => console.error(`Error adding record ${i + 1}:`, err)
      });
    }
  }

  onDelete(recordId: string) {
    if (!this.isAdmin()) {
      alert('Tylko administrator może usuwać rekordy.');
      return;
    }
    if (confirm('Czy na pewno chcesz usunąć ten rekord?')) {
      this.recordService.deleteRecord(recordId).subscribe(() => {
        this.records.update(current => current.filter(r => r.id !== recordId));
      });
    }
  }

  onSave(recordData: Record | Omit<Record, 'id'>) {
    if ('id' in recordData && recordData.id) {
      this.recordService.updateRecord(recordData as Record).subscribe(() => {
        this.records.update(current => current.map(r => r.id === (recordData as Record).id ? (recordData as Record) : r));
        this.closeForm();
      });
    } else {
      this.recordService.addRecord(recordData as Omit<Record, 'id'>).subscribe((id) => {
        const newRecord = { ...recordData, id } as Record;
        this.records.update(current => [newRecord, ...current]);
        this.closeForm();
      });
    }
  }

  closeForm() {
    this.isFormOpen.set(false);
    this.selectedRecord.set(null);
  }
}
