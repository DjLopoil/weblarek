import type { IProduct } from "../../types";
import type { IEvents } from "../base/Events";
import { Card } from "./Card";

export class PreviewCard extends Card {
  protected readonly descriptionElement: HTMLElement;
  protected readonly actionButton: HTMLButtonElement;

  constructor(
    container: HTMLElement,
    private readonly events: IEvents,
  ) {
    super(container);

    this.descriptionElement =
      container.querySelector<HTMLElement>(".card__text")!;
    this.actionButton =
      container.querySelector<HTMLButtonElement>(".card__button")!;

    this.actionButton.addEventListener("click", () => {
      const id = this.container.dataset.id;

      if (id === undefined) {
        throw new Error("Не задан id товара для подробной карточки");
      }

      const action = this.actionButton.dataset.action;

      if (action === "add") {
        this.events.emit("basket:item-add", { id });
      } else if (action === "remove") {
        this.events.emit("basket:item-remove", { id });
      } else {
        throw new Error("Не задано действие кнопки товара");
      }
    });
  }

  renderProduct(product: IProduct, inBasket: boolean): HTMLElement {
    this.container.dataset.id = product.id;
    this.setCardData(product);
    this.descriptionElement.textContent = product.description;

    const unavailable = product.price === null;
    this.actionButton.disabled = unavailable;
    this.actionButton.dataset.action = inBasket ? "remove" : "add";

    if (unavailable) {
      this.actionButton.textContent = "Недоступно";
    } else {
      this.actionButton.textContent = inBasket
        ? "Удалить из корзины"
        : "Купить";
    }

    return super.render();
  }
}
