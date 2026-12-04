import { Component } from "../base/Component";
import type { IProduct } from "../../types";

export abstract class Card extends Component<IProduct> {
  protected readonly titleElement: HTMLElement;
  protected readonly priceElement: HTMLElement;

  constructor(container: HTMLElement) {
    super(container);

    this.titleElement = container.querySelector<HTMLElement>(".card__title")!;
    this.priceElement = container.querySelector<HTMLElement>(".card__price")!;
  }

  protected setCardData(product: IProduct): void {
    this.titleElement.textContent = product.title;
    this.priceElement.textContent =
      product.price === null
        ? "Бесценно"
        : `${product.price} синапсов`;
  }
}