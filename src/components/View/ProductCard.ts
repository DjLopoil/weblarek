import type { IProduct } from "../../types";
import { CDN_URL, categoryMap } from "../../utils/constants";
import { Card } from "./Card";

export abstract class ProductCard extends Card {
  protected readonly categoryElement: HTMLElement;
  protected readonly imageElement: HTMLImageElement;

  constructor(container: HTMLElement) {
    super(container);

    this.categoryElement =
      container.querySelector<HTMLElement>(".card__category")!;
    this.imageElement =
      container.querySelector<HTMLImageElement>(".card__image")!;
  }

  protected setCardData(product: IProduct): void {
    super.setCardData(product);

    this.categoryElement.textContent = product.category;
    this.categoryElement.classList.remove(...Object.values(categoryMap));

    const categoryClass = Object.entries(categoryMap).find(
      ([category]) => category === product.category,
    )?.[1];

    if (categoryClass) {
      this.categoryElement.classList.add(categoryClass);
    }

    this.setImage(
      this.imageElement,
      CDN_URL + product.image,
      product.title,
    );
  }
}