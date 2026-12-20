import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { FocusTrap } from 'primeng/focustrap';
import { RecordForm } from '../../forms/record.form';
import { CustomerVisitRecord } from '../../interfaces/record.interface';
import { DocumentType } from '../../enums/document-type.enum';
import { PaymentMethod } from '../../enums/payment-method.enum';
import { Currency } from '../../enums/currency.enum';

@Component({
  selector: 'app-record-form',
  standalone: true,
  imports: [ReactiveFormsModule, Select, FocusTrap],
  templateUrl: './record-form.component.html',
  styleUrl: './record-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordFormComponent implements AfterViewInit {
  @Input() set record(value: CustomerVisitRecord | null) {
    if (value) {
      this.isEditMode = true;
      this.form.patchValue(value);
    } else {
      this.isEditMode = false;
      this.form.reset({
        date: new Date().toISOString(),
        payment: { method: PaymentMethod.CASH, amount: 0, currency: Currency.PLN },
        documents: [],
      });
    }
  }

  /** True while the parent saves the record. Blocks a second submit. */
  @Input() saving = false;

  /** Error from the last save attempt, shown in the form. */
  @Input() errorMessage = '';

  @Output() save = new EventEmitter<CustomerVisitRecord | Omit<CustomerVisitRecord, 'id'>>();
  @Output() cancel = new EventEmitter<void>();

  @ViewChild('firstInput') firstInput?: ElementRef<HTMLInputElement>;

  form = new RecordForm();
  isEditMode = false;

  availableDocuments = Object.values(DocumentType);
  paymentMethods = Object.values(PaymentMethod);
  currencies = Object.values(Currency);

  ngAfterViewInit() {
    // Move focus into the dialog so keyboard and screen-reader users start in the form.
    this.firstInput?.nativeElement.focus();
  }

  showError(control: AbstractControl): boolean {
    return control.touched && control.invalid;
  }

  toggleDocument(doc: DocumentType) {
    const currentDocs = this.form.documentsControl.value || [];
    if (currentDocs.includes(doc)) {
      this.form.documentsControl.setValue(currentDocs.filter((d) => d !== doc));
    } else {
      this.form.documentsControl.setValue([...currentDocs, doc]);
    }
    this.form.documentsControl.markAsTouched();
  }

  onSubmit() {
    if (this.saving) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.save.emit(this.form.getRawValue());
  }

  onCancel() {
    if (this.saving) return;
    this.cancel.emit();
  }
}
