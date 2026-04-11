import { ChangeDetectionStrategy, Component, inject, signal, computed, OnInit, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { RecordService } from '../../services/record.service';
import { ExcelService } from '../../../../core/services/excel.service';
import { LoginService } from '../../../../auth/services/login.service';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Record, RecordFilter, DateRangePreset } from '../../interfaces/record.interface';
import { RecordFormComponent } from '../record-form/record-form.component';
import { map, tap, debounceTime, startWith } from 'rxjs';
import { DatePickerModule } from 'primeng/datepicker';

@Component({
  selector: 'app-record-list',
  standalone: true,
  imports: [CommonModule, RecordFormComponent, FormsModule, ReactiveFormsModule, DatePickerModule],
  templateUrl: './record-list.component.html',
  styleUrl: './record-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RecordListComponent implements OnInit {
  private recordService = inject(RecordService);
  private excelService = inject(ExcelService);
  private loginService = inject(LoginService);
  private destroyRef = inject(DestroyRef);
  
  records = toSignal(this.recordService.getRecords().pipe(
    tap(records => console.log('Fetched records:', records)),
  ), { initialValue: [] });

  filterForm = new FormGroup({
    fullName: new FormControl('', { nonNullable: true }),
    company: new FormControl('', { nonNullable: true }),
    datePreset: new FormControl<DateRangePreset>('all', { nonNullable: true }),
    customDateRange: new FormControl<(Date | null)[] | null>(null)
  });

  filter = signal<RecordFilter>({
    fullName: '',
    company: '',
    datePreset: 'all'
  });

  ngOnInit() {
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

  onDelete(recordId: string) {
    if (!this.isAdmin()) {
      alert('Tylko administrator może usuwać rekordy.');
      return;
    }
    if (confirm('Czy na pewno chcesz usunąć ten rekord?')) {
      this.recordService.deleteRecord(recordId).subscribe();
    }
  }

  onSave(recordData: Record | Omit<Record, 'id'>) {
    if ('id' in recordData && recordData.id) {
      this.recordService.updateRecord(recordData as Record).subscribe(() => {
        this.closeForm();
      });
    } else {
      this.recordService.addRecord(recordData).subscribe(() => {
        this.closeForm();
      });
    }
  }

  closeForm() {
    this.isFormOpen.set(false);
    this.selectedRecord.set(null);
  }
}
