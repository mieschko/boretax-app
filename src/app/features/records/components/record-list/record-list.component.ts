import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecordService } from '../../services/record.service';
import { ExcelService } from '../../../../core/services/excel.service';
import { LoginService } from '../../../../auth/services/login.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { Record } from '../../interfaces/record.interface';
import { RecordFormComponent } from '../record-form/record-form.component';
import { map, tap } from 'rxjs';

@Component({
  selector: 'app-record-list',
  standalone: true,
  imports: [CommonModule, RecordFormComponent],
  templateUrl: './record-list.component.html',
  styleUrl: './record-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RecordListComponent {
  private recordService = inject(RecordService);
  private excelService = inject(ExcelService);
  private loginService = inject(LoginService);
  
  records = toSignal(this.recordService.getRecords().pipe(
    tap(records => console.log('Fetched records:', records)),
  ), { initialValue: [] });
  
  user = this.loginService.user;
  isAdmin = computed(() => this.user()?.role === 'admin');

  isFormOpen = signal(false);
  selectedRecord = signal<Record | null>(null);

  exportToExcel() {
    this.excelService.exportRecordsToExcel(this.records(), 'lista-rekordow.xlsx');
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
