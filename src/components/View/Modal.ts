import { Component } from "../base/Component";
import type { IEvents } from "../base/Events";

export class Modal extends Component<HTMLElement> {
  protected readonly modal: HTMLElement;
  protected readonly content: HTMLElement;
  protected readonly closeButton: HTMLButtonElement;

  constructor(
    container: HTMLElement,
    protected readonly events: IEvents,
  ) {
    super(container);

    this.modal = container;
    this.content = container.querySelector<HTMLElement>(".modal__content")!;
    this.closeButton =
      container.querySelector<HTMLButtonElement>(".modal__close")!;

    this.closeButton.addEventListener("click", () => {
      this.close();
    });

    this.modal.addEventListener("click", (event) => {
      if (event.target === this.modal) {
        this.close();
      }
    });
  }

  open(content: HTMLElement): void {
    this.content.replaceChildren(content);
    this.modal.classList.add("modal_active");
  }

  close(): void {
    this.modal.classList.remove("modal_active");
    this.content.replaceChildren();
    this.events.emit("modal:close");
  }
}
