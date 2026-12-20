import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  firstValueFrom,
  map,
  Observable,
  startWith,
  Subject,
  switchMap,
  takeUntil,
  tap,
} from 'rxjs';
import { QueryDocumentSnapshot } from '@angular/fire/firestore';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { Menu } from 'primeng/menu';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import isEqual from 'lodash/isEqual';
import uniqBy from 'lodash/uniqBy';

import { RecordService } from '../../services/record.service';
import { ExcelService } from '../../../../core/services/excel.service';
import { LoginService } from '../../../../auth/services/login.service';
import {
  CustomerVisitRecord,
  DateRangePreset,
  RecordFilter,
} from '../../interfaces/record.interface';
import { RecordFormComponent } from '../record-form/record-form.component';
import {
  endOfTheDay,
  getCurrentMonthDateRange,
  getPreviousMonthDateRange,
  startOfTheDay,
} from '../../utils/date-range.util';

const EMPTY_FILTERS = {
  firstName: '',
  lastName: '',
  company: '',
  datePreset: 'all' as DateRangePreset,
  customDateRange: null,
};

@Component({
  selector: 'app-record-list',
  standalone: true,
  imports: [
    DatePipe,
    CurrencyPipe,
    RecordFormComponent,
    ReactiveFormsModule,
    DatePickerModule,
    Select,
    Menu,
  ],
  templateUrl: './record-list.component.html',
  styleUrl: './record-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordListComponent implements OnInit {
  private recordService = inject(RecordService);
  private excelService = inject(ExcelService);
  private loginService = inject(LoginService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private destroyRef = inject(DestroyRef);

  private cancelLoadMore$ = new Subject<void>();
  private reload$ = new BehaviorSubject<void>(undefined);
  private lastVisibleDoc: QueryDocumentSnapshot | null = null;

  /** Element that opened the form or menu. Focus returns there when it closes. */
  private returnFocusTo: HTMLElement | null = null;

  private rowMenu = viewChild.required<Menu>('rowMenu');

  readonly skeletonRows = [1, 2, 3, 4, 5];

  pageChunks = signal<CustomerVisitRecord[][]>([]);
  records = computed(() => uniqBy(this.pageChunks().flat(), 'id'));
  hasMore = signal(false);
  loading = signal(false);
  initialLoading = signal(true);
  loadError = signal(false);
  exporting = signal(false);

  user = this.loginService.user;
  isAdmin = computed(() => this.user()?.role === 'admin');

  isFormOpen = signal(false);
  selectedRecord = signal<CustomerVisitRecord | null>(null);
  saving = signal(false);
  saveError = signal('');

  datePresets = [
    { label: 'Wszystko', value: 'all' },
    { label: 'Obecny miesiąc', value: 'current-month' },
    { label: 'Poprzedni miesiąc', value: 'last-month' },
    { label: 'Własny zakres', value: 'custom' },
  ];

  filterForm = new FormGroup({
    firstName: new FormControl('', { nonNullable: true }),
    lastName: new FormControl('', { nonNullable: true }),
    company: new FormControl('', { nonNullable: true }),
    datePreset: new FormControl<DateRangePreset>('all', { nonNullable: true }),
    customDateRange: new FormControl<(Date | null)[] | null>(null),
  });

  private filterValues = toSignal(this.filterForm.valueChanges, {
    initialValue: this.filterForm.getRawValue(),
  });

  hasActiveFilters = computed(() => {
    const v = this.filterValues();
    return !!(
      v.firstName?.trim() ||
      v.lastName?.trim() ||
      v.company?.trim() ||
      (v.datePreset && v.datePreset !== 'all')
    );
  });

  /** Items of the shared row menu, built for the record whose menu is open. */
  rowMenuRecord = signal<CustomerVisitRecord | null>(null);
  /** Id of the record whose menu is open, for aria-expanded on its button. */
  openMenuRecordId = signal<string | null>(null);
  rowMenuItems = computed<MenuItem[]>(() => {
    const record = this.rowMenuRecord();
    if (!record) return [];

    const items: MenuItem[] = [
      { label: 'Edytuj', icon: 'pi pi-pencil', command: () => this.onEdit(record) },
    ];
    if (this.isAdmin()) {
      items.push({
        label: 'Usuń',
        icon: 'pi pi-trash',
        styleClass: 'menu-item-danger',
        command: () => this.onDelete(record),
      });
    }
    return items;
  });

  filters$ = new BehaviorSubject<RecordFilter>({
    firstName: '',
    lastName: '',
    company: '',
    startDate: undefined,
    endDate: undefined,
  });

  ngOnInit() {
    combineLatest([this.filters$.pipe(distinctUntilChanged(isEqual)), this.reload$])
      .pipe(
        map(([filters]) => filters),
        tap(() => {
          this.pageChunks.set([]);
          this.cancelLoadMore$.next();
          this.lastVisibleDoc = null;
          this.hasMore.set(false);
          this.loadError.set(false);
          this.initialLoading.set(true);
        }),
        switchMap((filters: RecordFilter) =>
          this.recordService.getFilteredPaginatedRecords(filters).pipe(
            catchError((err) => {
              console.error('Error loading records:', err);
              this.initialLoading.set(false);
              this.loadError.set(true);
              return EMPTY;
            }),
          ),
        ),
        tap((result) => {
          this.pageChunks.update((chunks) => {
            const next = [...chunks];
            next[0] = result.data;
            return next;
          });
          this.lastVisibleDoc = result.lastVisible;
          this.hasMore.set(!!result.lastVisible);
          this.initialLoading.set(false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();

    this.filterForm.valueChanges
      .pipe(startWith(this.filterForm.value), debounceTime(200), takeUntilDestroyed(this.destroyRef))
      .subscribe((values) => {
        const { firstName, lastName, company, datePreset, customDateRange } = values;

        let startDate: string | undefined = undefined;
        let endDate: string | undefined = undefined;

        if (datePreset === 'custom' && customDateRange && customDateRange.filter(Boolean).length === 2) {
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

        this.filters$.next({ firstName, lastName, company, startDate, endDate });
      });
  }

  resetFilters() {
    this.filterForm.reset(EMPTY_FILTERS);
  }

  retry() {
    this.reload$.next();
  }

  loadMoreRecords() {
    if (!this.lastVisibleDoc || this.loading() || !this.hasMore()) return;

    const currentFilters = this.filters$.getValue();
    const pageIndex = this.pageChunks().length;

    this.loading.set(true);
    this.recordService
      .getFilteredPaginatedRecords(currentFilters, this.lastVisibleDoc)
      .pipe(takeUntil(this.cancelLoadMore$), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.pageChunks.update((chunks) => {
            const next = [...chunks];
            next[pageIndex] = result.data;
            return next;
          });
          this.lastVisibleDoc = result.lastVisible;
          this.hasMore.set(!!result.lastVisible);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Error loading more records:', err);
          this.loading.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Nie udało się pobrać kolejnych rekordów',
            detail: 'Sprawdź połączenie z internetem i kliknij „Pokaż więcej” jeszcze raz.',
          });
        },
      });
  }

  async exportToExcel() {
    if (this.exporting()) return;
    this.exporting.set(true);
    try {
      const records = await firstValueFrom(this.recordService.getRecords(this.filters$.getValue()));
      this.excelService.exportRecordsToExcel(records, 'lista-rekordow.xlsx');
    } catch (err) {
      console.error('Error exporting records:', err);
      this.messageService.add({
        severity: 'error',
        summary: 'Nie udało się wyeksportować rekordów',
        detail: 'Sprawdź połączenie z internetem i spróbuj ponownie.',
      });
    } finally {
      this.exporting.set(false);
    }
  }

  openRowMenu(event: MouseEvent, record: CustomerVisitRecord) {
    this.returnFocusTo = event.currentTarget as HTMLElement;
    this.rowMenuRecord.set(record);
    this.rowMenu().toggle(event);
  }

  onAdd(event: Event) {
    this.returnFocusTo = event.currentTarget as HTMLElement;
    this.selectedRecord.set(null);
    this.saveError.set('');
    this.isFormOpen.set(true);
  }

  onEdit(record: CustomerVisitRecord) {
    this.selectedRecord.set(record);
    this.saveError.set('');
    this.isFormOpen.set(true);
  }

  onDelete(record: CustomerVisitRecord) {
    if (!this.isAdmin()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Brak uprawnień',
        detail: 'Tylko administrator może usuwać rekordy.',
      });
      return;
    }

    const name = `${record.firstName} ${record.lastName}`;
    this.confirmationService.confirm({
      header: 'Usunąć rekord?',
      message: `Rekord klienta ${name} zostanie usunięty na stałe. Tej operacji nie można cofnąć.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Usuń rekord',
      rejectLabel: 'Anuluj',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary p-button-outlined',
      defaultFocus: 'reject',
      accept: () => {
        this.recordService.deleteRecord(record.id).subscribe({
          next: () =>
            this.messageService.add({
              severity: 'success',
              summary: 'Usunięto rekord',
              detail: `Rekord klienta ${name} został usunięty.`,
            }),
          error: (err) => {
            console.error('Error deleting record:', err);
            this.messageService.add({
              severity: 'error',
              summary: 'Nie udało się usunąć rekordu',
              detail: 'Rekord nadal istnieje. Sprawdź połączenie z internetem i spróbuj ponownie.',
            });
          },
        });
      },
    });
  }

  onSave(recordData: CustomerVisitRecord | Omit<CustomerVisitRecord, 'id'>) {
    if (this.saving()) return;
    this.saving.set(true);
    this.saveError.set('');

    const isEdit = 'id' in recordData && !!recordData.id;
    const request$: Observable<unknown> = isEdit
      ? this.recordService.updateRecord(this.prepareEdited(recordData as CustomerVisitRecord))
      : this.recordService.addRecord(this.prepareNew(recordData));

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.messageService.add({
          severity: 'success',
          summary: isEdit ? 'Zapisano zmiany' : 'Dodano rekord',
          detail: `${recordData.firstName} ${recordData.lastName}`,
        });
      },
      error: (err: { code?: string }) => {
        console.error('Error saving record:', err);
        this.saving.set(false);
        this.saveError.set(
          err?.code === 'permission-denied'
            ? 'Nie masz uprawnień do zapisu tego rekordu.'
            : 'Nie udało się zapisać rekordu. Twoje dane są nadal w formularzu. Sprawdź połączenie z internetem i spróbuj ponownie.',
        );
      },
    });
  }

  closeForm() {
    this.isFormOpen.set(false);
    this.selectedRecord.set(null);
    this.saveError.set('');
    this.restoreFocus();
  }

  private prepareEdited(record: CustomerVisitRecord): CustomerVisitRecord {
    record.edited = { by: this.user()?.email ?? 'unknown', at: new Date().toISOString() };
    record._firstName = record.firstName.trim().toLowerCase();
    record._lastName = record.lastName.trim().toLowerCase();
    record._company = record.company?.trim().toLowerCase();
    return record;
  }

  private prepareNew(record: Omit<CustomerVisitRecord, 'id'>): Omit<CustomerVisitRecord, 'id'> {
    record.created = { by: this.user()?.email ?? 'unknown', at: new Date().toISOString() };
    record._firstName = record.firstName.trim().toLowerCase();
    record._lastName = record.lastName.trim().toLowerCase();
    record._company = record.company?.trim().toLowerCase();
    return record;
  }

  private restoreFocus() {
    const target = this.returnFocusTo;
    this.returnFocusTo = null;
    if (target?.isConnected) {
      setTimeout(() => target.focus());
    }
  }
}
