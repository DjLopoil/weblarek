import type { TPayment } from "../../types";
import type { IEvents } from "../base/Events";
import { Form } from "./Form";

export class OrderForm extends Form {
  protected readonly cardButton: HTMLButtonElement;
  protected readonly cashButton: HTMLButtonElement;
  protected readonly addressInput: HTMLInputElement;

  constructor(container: HTMLFormElement, events: IEvents) {
    super(container, events, "order:contacts");

    this.cardButton =
      container.querySelector<HTMLButtonElement>('button[name="card"]')!;
    this.cashButton = container.querySelector<HTMLButtonElement>(
      'button[name="cash"]',
    )!;
    this.addressInput = container.querySelector<HTMLInputElement>(
      'input[name="address"]',
    )!;

    this.cardButton.addEventListener("click", () => {
      this.events.emit("order:field-change", {
        field: "payment",
        value: "card",
      });
    });

    this.cashButton.addEventListener("click", () => {
      this.events.emit("order:field-change", {
        field: "payment",
        value: "cash",
      });
    });
  }

  setPayment(payment: TPayment | null): void {
    this.cardButton.classList.toggle("button_alt-active", payment === "card");
    this.cashButton.classList.toggle("button_alt-active", payment === "cash");
  }

  setAddress(address: string): void {
    this.addressInput.value = address;
  }
}
