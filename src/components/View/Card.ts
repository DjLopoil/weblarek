import { Component } from "../base/Component";
import type { IProduct } from "../../types";
import { CDN_URL, categoryMap } from "../../utils/constants";

export abstract class Card extends Component<IProduct> {
  protected readonly titleElement: HTMLElement;
  protected readonly categoryElement: HTMLElement | null;
  protected readonly imageElement: HTMLImageElement | null;
  protected readonly priceElement: HTMLElement;

  constructor(container: HTMLElement) {
    super(container);

    this.titleElement = container.querySelector<HTMLElement>(".card__title")!;
    this.categoryElement =
      container.querySelector<HTMLElement>(".card__category");
    this.imageElement =
      container.querySelector<HTMLImageElement>(".card__image");
    this.priceElement = container.querySelector<HTMLElement>(".card__price")!;
  }

  protected setCardData(product: IProduct): void {
    this.titleElement.textContent = product.title;

    if (this.categoryElement) {
      this.categoryElement.textContent = product.category;
      this.categoryElement.classList.remove(...Object.values(categoryMap));

      const categoryClass = Object.entries(categoryMap).find(
        ([category]) => category === product.category,
      )?.[1];

      if (categoryClass) {
        this.categoryElement.classList.add(categoryClass);
      }
    }

    if (this.imageElement) {
      this.setImage(this.imageElement, CDN_URL + product.image, product.title);
    }
    this.priceElement.textContent =
      product.price === null ? "Недоступно" : `${product.price} синапсов`;
  }
}
