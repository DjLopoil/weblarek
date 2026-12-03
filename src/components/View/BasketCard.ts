import type { IProduct } from "../../types";
import type { IEvents } from "../base/Events";
import { Card } from "./Card";

export class BasketCard extends Card {
  protected readonly indexElement: HTMLElement;
  protected readonly deleteButton: HTMLButtonElement;

  constructor(
    container: HTMLElement,
    private readonly events: IEvents,
  ) {
    super(container);

    this.indexElement = container.querySelector<HTMLElement>(
      ".basket__item-index",
    )!;
    this.deleteButton = container.querySelector<HTMLButtonElement>(
      ".basket__item-delete",
    )!;

    this.deleteButton.addEventListener("click", () => {
      const id = this.container.dataset.id;

      if (id === undefined) {
        throw new Error("Не задан id товара в корзине");
      }

      this.events.emit("basket:item-remove", { id });
    });
  }

  renderProduct(product: IProduct, index: number): HTMLElement {
    this.container.dataset.id = product.id;
    this.indexElement.textContent = String(index);
    this.setCardData(product);

    return super.render();
  }
}
