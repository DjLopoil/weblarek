import type { IProduct } from "../../types";
import type { IEvents } from "../base/Events";
import { Card } from "./Card";

export class CatalogCard extends Card {
  constructor(container: HTMLElement, private readonly events: IEvents,) {
    super(container);

    this.container.addEventListener("click", () => {
      const id = this.container.dataset.id;

      if (id === undefined) {
        throw new Error("Не задан id товара для карточки каталога");
      }

      this.events.emit("card:select", { id });
    });
  }

  renderProduct(product: IProduct): HTMLElement {
    this.container.dataset.id = product.id;
    this.setCardData(product);

    return super.render();
  }
}