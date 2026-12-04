import type { IProduct } from "../../types";
import { Card } from "./Card";

export class BasketCard extends Card {
  protected readonly indexElement: HTMLElement;
  protected readonly deleteButton: HTMLButtonElement;

  constructor(
    container: HTMLElement,
    private readonly onRemove: () => void,
  ) {
    super(container);

    this.indexElement = container.querySelector<HTMLElement>(
      ".basket__item-index",
    )!;
    this.deleteButton = container.querySelector<HTMLButtonElement>(
      ".basket__item-delete",
    )!;

    this.deleteButton.addEventListener("click", () => {
      this.onRemove();
    });
  }

  renderProduct(product: IProduct, index: number): HTMLElement {
    this.indexElement.textContent = String(index);
    this.setCardData(product);

    return super.render();
  }
}
