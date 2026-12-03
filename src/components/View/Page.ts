import { Component } from "../base/Component";
import type { IEvents } from "../base/Events";

export class Page extends Component<HTMLElement> {
  protected readonly catalog: HTMLElement;
  protected readonly basketCounter: HTMLElement;
  protected readonly basketButton: HTMLButtonElement;

  constructor(
    container: HTMLElement,
    protected readonly events: IEvents,
  ) {
    super(container);

    this.catalog = container.querySelector<HTMLElement>(".gallery")!;
    this.basketCounter = container.querySelector<HTMLElement>(
      ".header__basket-counter",
    )!;
    this.basketButton =
      container.querySelector<HTMLButtonElement>(".header__basket")!;

    this.basketButton.addEventListener("click", () => {
      this.events.emit("basket:open");
    });
  }

  renderCatalog(cards: HTMLElement[]): void {
    this.catalog.replaceChildren(...cards);
  }

  setBasketCounter(count: number): void {
    this.basketCounter.textContent = String(count);
  }
}
