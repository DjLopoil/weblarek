import { Component } from "../base/Component";
import type { IEvents } from "../base/Events";

export class Success extends Component<HTMLElement> {
  protected readonly description: HTMLElement;
  protected readonly closeButton: HTMLButtonElement;

  constructor(container: HTMLElement, private readonly events: IEvents) {
    super(container);

    this.description = container.querySelector<HTMLElement>(
      ".order-success__description",
    )!;
    this.closeButton = container.querySelector<HTMLButtonElement>(
      ".order-success__close",
    )!;

    this.closeButton.addEventListener("click", () => {
      this.events.emit("success:close");
    });
  }

  renderSuccess(total: number): HTMLElement {
    this.description.textContent = `Списано ${total} синапсов`;

    return super.render();
  }
}