import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DocumentType } from '../enums/document-type.enum';

export class RecordForm extends FormGroup {
  constructor() {
    super({
      id: new FormControl(''),
      date: new FormControl(new Date().toISOString(), { validators: [Validators.required], nonNullable: true }),
      firstName: new FormControl('', { validators: [Validators.required], nonNullable: true }),
      lastName: new FormControl('', { validators: [Validators.required], nonNullable: true }),
      documents: new FormControl<DocumentType[]>([], { validators: [Validators.required], nonNullable: true }),
      whatDone: new FormControl('', { validators: [Validators.required, Validators.maxLength(200)], nonNullable: true }),
      payment: new FormGroup({
        method: new FormControl('Gotówka', { validators: [Validators.required], nonNullable: true }),
        amount: new FormControl(0, { validators: [Validators.required], nonNullable: true })
      })
    });
  }

  get idControl() { return this.get('id') as FormControl; }
  get dateControl() { return this.get('date') as FormControl; }
  get firstNameControl() { return this.get('firstName') as FormControl; }
  get lastNameControl() { return this.get('lastName') as FormControl; }
  get documentsControl() { return this.get('documents') as FormControl<DocumentType[]>; }
  get whatDoneControl() { return this.get('whatDone') as FormControl; }
  get paymentGroup() { return this.get('payment') as FormGroup; }
  get paymentMethodControl() { return this.paymentGroup.get('method') as FormControl; }
  get paymentAmountControl() { return this.paymentGroup.get('amount') as FormControl; }
}
