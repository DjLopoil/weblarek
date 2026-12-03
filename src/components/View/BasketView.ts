import { Component } from "../base/Component";
import type { IEvents } from "../base/Events";

export class BasketView extends Component<HTMLElement> {
  protected readonly list: HTMLElement;
  protected readonly total: HTMLElement;
  protected readonly checkoutButton: HTMLButtonElement;

  constructor(
    container: HTMLElement,
    private readonly events: IEvents,
  ) {
    super(container);

    this.list = container.querySelector<HTMLElement>(".basket__list")!;
    this.total = container.querySelector<HTMLElement>(".basket__price")!;
    this.checkoutButton =
      container.querySelector<HTMLButtonElement>(".basket__button")!;

    this.checkoutButton.addEventListener("click", () => {
      this.events.emit("order:start");
    });
  }

  renderBasket(items: HTMLElement[], total: number): HTMLElement {
    if (items.length === 0) {
      this.list.textContent = "Корзина пуста";
    } else {
      this.list.replaceChildren(...items);
    }

    this.total.textContent = `${total} синапсов`;
    this.checkoutButton.disabled = items.length === 0;

    return super.render();
  }
}
