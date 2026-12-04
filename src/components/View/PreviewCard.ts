import type { IProduct } from "../../types";
import { ProductCard } from "./ProductCard";

export class PreviewCard extends ProductCard {
  protected readonly descriptionElement: HTMLElement;
  protected readonly actionButton: HTMLButtonElement;

  constructor(
    container: HTMLElement,
    private readonly onAction: () => void,
  ) {
    super(container);

    this.descriptionElement =
      container.querySelector<HTMLElement>(".card__text")!;
    this.actionButton =
      container.querySelector<HTMLButtonElement>(".card__button")!;

    this.actionButton.addEventListener("click", () => {
      this.onAction();
    });
  }

  renderProduct(product: IProduct, inBasket: boolean): HTMLElement {
    this.setCardData(product);
    this.descriptionElement.textContent = product.description;

    const unavailable = product.price === null;
    this.actionButton.disabled = unavailable;
    this.actionButton.textContent = unavailable
      ? "Недоступно"
      : inBasket
        ? "Удалить из корзины"
        : "Купить";

    return super.render();
  }
}
