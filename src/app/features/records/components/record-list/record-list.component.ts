import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecordService } from '../../services/record.service';
import { ExcelService } from '../../../../core/services/excel.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-record-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './record-list.component.html',
  styleUrl: './record-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RecordListComponent {
  private recordService = inject(RecordService);
  private excelService = inject(ExcelService);
  
  records = toSignal(this.recordService.getRecords(), { initialValue: [] });

  exportToExcel() {
    this.excelService.exportRecordsToExcel(this.records(), 'lista-rekordow.xlsx');
  }

  onEdit(recordId: string) {
    console.log('Edit record:', recordId);
  }

  onDelete(recordId: string) {
    console.log('Delete record:', recordId);
  }
}
