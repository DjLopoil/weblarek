import { Component } from "../base/Component";
import type { IEvents } from "../base/Events";

export abstract class Form extends Component<HTMLElement> {
  protected readonly form: HTMLFormElement;
  protected readonly submitButton: HTMLButtonElement;
  protected readonly errors: HTMLElement;

  constructor(
    container: HTMLFormElement,
    protected readonly events: IEvents,
    private readonly submitEvent: string,
  ) {
    super(container);

    this.form = container;
    this.submitButton = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    )!;
    this.errors = container.querySelector<HTMLElement>(".form__errors")!;

    this.form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!this.submitButton.disabled) {
        this.events.emit(this.submitEvent);
      }
    });

    this.form.addEventListener("input", (event) => {
      const target = event.target;

      if (target instanceof HTMLInputElement) {
        this.events.emit("order:field-change", {
          field: target.name,
          value: target.value,
        });
      }
    });
  }

  setState(isValid: boolean, errorMessage: string): void {
    this.submitButton.disabled = !isValid;
    this.errors.textContent = errorMessage;
  }
}