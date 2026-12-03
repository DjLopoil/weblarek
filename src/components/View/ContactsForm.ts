import type { IEvents } from "../base/Events";
import { Form } from "./Form";

export class ContactsForm extends Form {
  protected readonly emailInput: HTMLInputElement;
  protected readonly phoneInput: HTMLInputElement;

  constructor(container: HTMLFormElement, events: IEvents) {
    super(container, events, "order:submit");

    this.emailInput = container.querySelector<HTMLInputElement>(
      'input[name="email"]',
    )!;
    this.phoneInput = container.querySelector<HTMLInputElement>(
      'input[name="phone"]',
    )!;
  }

  setEmail(email: string): void {
    this.emailInput.value = email;
  }
  setPhone(phone: string): void {
    this.phoneInput.value = phone;
  }
}
