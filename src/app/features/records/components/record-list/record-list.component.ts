import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RecordService } from '../../services/record.service';
import { ExcelService } from '../../../../core/services/excel.service';
import { LoginService } from '../../../../auth/services/login.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DateRangePreset, CustomerVisitRecord, RecordFilter } from '../../interfaces/record.interface';
import { DocumentType } from '../../enums/document-type.enum';
import { PaymentMethod } from '../../enums/payment-method.enum';
import { Currency } from '../../enums/currency.enum';
import { RecordFormComponent } from '../record-form/record-form.component';
import {
  BehaviorSubject,
  debounceTime,
  distinctUntilChanged,
  startWith,
  Subject,
  switchMap,
  takeUntil,
  tap,
} from 'rxjs';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { QueryDocumentSnapshot } from '@angular/fire/firestore';
import {
  endOfTheDay,
  getCurrentMonthDateRange,
  getPreviousMonthDateRange,
  startOfTheDay,
} from '../../utils/date-range.util';
import isEqual from 'lodash/isEqual';
import uniqBy from 'lodash/uniqBy'

@Component({
  selector: 'app-record-list',
  standalone: true,
  imports: [
    CommonModule,
    RecordFormComponent,
    FormsModule,
    ReactiveFormsModule,
    DatePickerModule,
    Select,
  ],
  templateUrl: './record-list.component.html',
  styleUrl: './record-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordListComponent implements OnInit {
  private recordService = inject(RecordService);
  private excelService = inject(ExcelService);
  private loginService = inject(LoginService);
  private destroyRef = inject(DestroyRef);

  private cancelLoadMore$ = new Subject<void>();

  private lastVisibleDoc: QueryDocumentSnapshot | null = null;

  pageChunks = signal<CustomerVisitRecord[][]>([]);

  records = computed(() => {
   return uniqBy(this.pageChunks().flat(), 'id');
  });
  hasMore = signal(true);
  loading = signal(false);

  datePresets = [
    { label: 'Wszystko', value: 'all' },
    { label: 'Obecny miesiąc', value: 'current-month' },
    { label: 'Ostatni miesiąc', value: 'last-month' },
    { label: 'Zakres własny', value: 'custom' },
  ];

  filterForm = new FormGroup({
    fullName: new FormControl('', { nonNullable: true }),
    company: new FormControl('', { nonNullable: true }),
    datePreset: new FormControl<DateRangePreset>('all', { nonNullable: true }),
    customDateRange: new FormControl<(Date | null)[] | null>(null),
  });

  resetFilters() {
    this.filterForm.reset({
      fullName: '',
      company: '',
      datePreset: 'all',
      customDateRange: null,
    });
  }

  filters$: BehaviorSubject<RecordFilter> = new BehaviorSubject<RecordFilter>({
    fullName: '',
    company: '',
    startDate: undefined,
    endDate: undefined,
  });

  ngOnInit() {
    this.filters$
      .pipe(
        distinctUntilChanged(isEqual),
        tap(() => {
          this.pageChunks.set([]);
          this.cancelLoadMore$.next();
          this.lastVisibleDoc = null;
        }),
        switchMap((filters: RecordFilter) => {
          return this.recordService.getFilteredRecords(filters);
        }),
        tap((records) => {
          this.pageChunks.update((chunks) => {
            const next = [...chunks];
            next[0] = records.data;
            return next;
          });
          this.lastVisibleDoc = records.lastVisible;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();

    this.filterForm.valueChanges
      .pipe(
        startWith(this.filterForm.value),
        debounceTime(200),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((values) => {
        const { fullName, company, datePreset, customDateRange } = values;

        let startDate: string | undefined = undefined;
        let endDate: string | undefined = undefined;

        if (
          datePreset === 'custom' &&
          customDateRange &&
          customDateRange.filter(Boolean).length === 2
        ) {
          const [start, end] = customDateRange;
          startDate = start ? startOfTheDay(start) : undefined;
          endDate = end ? endOfTheDay(end) : undefined;
        }

        if (datePreset === 'last-month') {
          const lastMonth = getPreviousMonthDateRange();
          startDate = lastMonth.startDate;
          endDate = lastMonth.endDate;
        }

        if (datePreset === 'current-month') {
          const currentMonth = getCurrentMonthDateRange();
          startDate = currentMonth.startDate;
          endDate = currentMonth.endDate;
        }

        this.filters$.next({
          fullName,
          company,
          startDate,
          endDate,
        });
      });
  }

  loadMoreRecords() {
    if (!this.lastVisibleDoc) return;

    const currentFilters = this.filters$.getValue();
    if (this.loading() || !this.hasMore()) return;

    const pageIndex = this.pageChunks().length;

    this.loading.set(true);
    this.recordService
      .getFilteredRecords(currentFilters, this.lastVisibleDoc)
      .pipe(takeUntil(this.cancelLoadMore$), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.pageChunks.update((chunks) => {
            const next = [...chunks];
            next[pageIndex] = result.data;
            return next;
          });
          // this.records.update((current) => [...current, ...result.data]);
          this.lastVisibleDoc = result.lastVisible;
          this.hasMore.set(!!result.lastVisible);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Error loading more records:', err);
          this.loading.set(false);
        },
      });
  }



  user = this.loginService.user;
  isAdmin = computed(() => this.user()?.role === 'admin');

  isFormOpen = signal(false);
  selectedRecord = signal<CustomerVisitRecord | null>(null);

  exportToExcel() {
    alert('Implement exprot to excel');
    // this.excelService.exportRecordsToExcel(this.filteredRecords(), 'lista-rekordow.xlsx');
  }

  onAdd() {
    this.selectedRecord.set(null);
    this.isFormOpen.set(true);
  }

  onEdit(recordId: string) {
    const record = this.records().find((r) => r.id === recordId);
    if (record) {
      this.selectedRecord.set(record);
      this.isFormOpen.set(true);
    }
  }

  onDelete(recordId: string) {
    if (!this.isAdmin()) {
      alert('Tylko administrator może usuwać rekordy.');
      return;
    }
    if (confirm('Czy na pewno chcesz usunąć ten rekord?')) {
      this.recordService.deleteRecord(recordId).subscribe(() => {});
    }
  }

  onSave(recordData: CustomerVisitRecord | Omit<CustomerVisitRecord, 'id'>) {
    if ('id' in recordData && recordData.id) {
      const editedRecord = recordData as CustomerVisitRecord;
      editedRecord.edited = {
        by: this.user()?.email ?? 'unknown',
        at: new Date().toISOString(),
      }
      this.recordService.updateRecord(recordData as CustomerVisitRecord).subscribe((next) => {
        this.closeForm();
      });
    } else {
      const newRecord = recordData;
      newRecord.created = {
        by: this.user()?.email ?? 'unknown',
        at: new Date().toISOString(),
      }
      this.recordService.addRecord(newRecord as Omit<CustomerVisitRecord, 'id'>).subscribe((id) => {
        this.closeForm();
      });
    }
  }

  closeForm() {
    this.isFormOpen.set(false);
    this.selectedRecord.set(null);
  }
}
