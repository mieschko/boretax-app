import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { RecordForm } from '../../forms/record.form';
import { CustomerVisitRecord } from '../../interfaces/record.interface';
import { DocumentType } from '../../enums/document-type.enum';
import { PaymentMethod } from '../../enums/payment-method.enum';
import { Currency } from '../../enums/currency.enum';

@Component({
  selector: 'app-record-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, Select],
  templateUrl: './record-form.component.html',
  styleUrl: './record-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RecordFormComponent implements OnInit {
  @Input() set record(value: CustomerVisitRecord | null) {
    if (value) {
      this.isEditMode = true;
      this.form.patchValue(value);
    } else {
      this.isEditMode = false;
      this.form.reset({
        date: new Date().toISOString(),
        payment: { method: PaymentMethod.CASH, amount: 0, currency: Currency.PLN },
        documents: []
      });
    }
  }
  
  @Output() save = new EventEmitter<CustomerVisitRecord | Omit<CustomerVisitRecord, 'id'>>();
  @Output() cancel = new EventEmitter<void>();

  form = new RecordForm();
  isEditMode = false;
  
  availableDocuments = Object.values(DocumentType);
  paymentMethods = Object.values(PaymentMethod);
  currencies = Object.values(Currency);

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
