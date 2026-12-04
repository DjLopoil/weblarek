import type { IProduct } from "../../types";
import { ProductCard } from "./ProductCard";

export class CatalogCard extends ProductCard {
  constructor(
    container: HTMLElement,
    private readonly onSelect: () => void,
  ) {
    super(container);

    this.container.addEventListener("click", () => {
      this.onSelect();
    });
  }

  renderProduct(product: IProduct): HTMLElement {
    this.setCardData(product);

    return super.render();
  }
}