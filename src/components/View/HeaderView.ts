import { Component } from "../base/Component";
import type { IEvents } from "../base/Events";

export class HeaderView extends Component<HTMLElement> {
  protected readonly basketCounter: HTMLElement;
  protected readonly basketButton: HTMLButtonElement;

  constructor(
    container: HTMLElement,
    private readonly events: IEvents,
  ) {
    super(container);

    this.basketCounter = container.querySelector<HTMLElement>(
      ".header__basket-counter",
    )!;
    this.basketButton =
      container.querySelector<HTMLButtonElement>(".header__basket")!;

    this.basketButton.addEventListener("click", () => {
      this.events.emit("basket:open");
    });
  }

  setBasketCounter(count: number): void {
    this.basketCounter.textContent = String(count);
  }
}
