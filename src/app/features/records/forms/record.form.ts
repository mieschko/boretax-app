import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DocumentType } from '../enums/document-type.enum';
import { PaymentMethod } from '../enums/payment-method.enum';
import { Currency } from '../enums/currency.enum';

export class RecordForm extends FormGroup {
  constructor() {
    super({
      id: new FormControl(''),
      date: new FormControl(new Date().toISOString(), { validators: [Validators.required], nonNullable: true }),
      firstName: new FormControl('', { validators: [Validators.required], nonNullable: true }),
      lastName: new FormControl('', { validators: [Validators.required], nonNullable: true }),
      company: new FormControl('', { nonNullable: true }),
      documents: new FormControl<DocumentType[]>([], { nonNullable: true }),
      whatDone: new FormControl('', { validators: [Validators.maxLength(200)], nonNullable: true }),
      payment: new FormGroup({
        method: new FormControl<PaymentMethod>(PaymentMethod.CASH, { validators: [Validators.required], nonNullable: true }),
        amount: new FormControl(0, { validators: [Validators.required, Validators.min(0)], nonNullable: true }),
        currency: new FormControl<Currency>(Currency.PLN, { validators: [Validators.required], nonNullable: true })
      })
    });
  }

  get idControl() { return this.get('id') as FormControl; }
  get dateControl() { return this.get('date') as FormControl; }
  get firstNameControl() { return this.get('firstName') as FormControl; }
  get lastNameControl() { return this.get('lastName') as FormControl; }
  get companyControl() { return this.get('company') as FormControl; }
  get documentsControl() { return this.get('documents') as FormControl<DocumentType[]>; }
  get whatDoneControl() { return this.get('whatDone') as FormControl; }
  get paymentGroup() { return this.get('payment') as FormGroup; }
  get paymentMethodControl() { return this.paymentGroup.get('method') as FormControl<PaymentMethod>; }
  get paymentAmountControl() { return this.paymentGroup.get('amount') as FormControl; }
  get paymentCurrencyControl() { return this.paymentGroup.get('currency') as FormControl<Currency>; }
}
