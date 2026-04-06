import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RecordForm } from '../../forms/record.form';
import { Record } from '../../interfaces/record.interface';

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
      this.availableDocuments = [...new Set([...this.availableDocuments, ...value.documents])];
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
  
  availableDocuments = ['PIT', 'VAT', 'CIT', 'ZUS', 'REGON', 'KRS', 'Upoważnienie', 'Wniosek', 'Faktura', 'Umowa', 'Aneks', 'Zaświadczenie'];
  paymentMethods = ['Karta', 'Przelew', 'Gotówka', 'BLIK'];

  ngOnInit() {}

  toggleDocument(doc: string) {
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
