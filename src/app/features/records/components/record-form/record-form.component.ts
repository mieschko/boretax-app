import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RecordForm } from '../../forms/record.form';
import { Record } from '../../interfaces/record.interface';
import { DocumentType } from '../../enums/document-type.enum';

@Component({
  selector: 'app-record-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './record-form.component.html',
  styleUrl: './record-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RecordFormComponent implements OnInit {
  @Input() set record(value: Record | null) {
    if (value) {
      this.isEditMode = true;
      this.form.patchValue(value);
    } else {
      this.isEditMode = false;
      this.form.reset({
        date: new Date().toISOString(),
        payment: { method: 'Gotówka', amount: 0 },
        documents: []
      });
    }
  }
  
  @Output() save = new EventEmitter<Record | Omit<Record, 'id'>>();
  @Output() cancel = new EventEmitter<void>();

  form = new RecordForm();
  isEditMode = false;
  
  availableDocuments = Object.values(DocumentType);
  paymentMethods = ['Karta', 'Przelew', 'Gotówka', 'BLIK'];

  ngOnInit() {}

  toggleDocument(doc: DocumentType) {
    const currentDocs = this.form.documentsControl.value || [];
    if (currentDocs.includes(doc)) {
      this.form.documentsControl.setValue(currentDocs.filter(d => d !== doc));
    } else {
      this.form.documentsControl.setValue([...currentDocs, doc]);
    }
    this.form.documentsControl.markAsTouched();
  }

  onSubmit() {
    if (this.form.valid) {
      this.save.emit(this.form.getRawValue());
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
