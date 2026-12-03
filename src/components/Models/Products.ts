import type { IProduct } from "../../types";
import type { IEvents } from "../base/Events";

export class Products {
  //items — каталог.
  private items: IProduct[] = [];
  //selectedProduct — товар, выбранный для просмотра.
  private selectedProduct: IProduct | null = null;

  constructor(private readonly events: IEvents) {}

  //setItems и getItems записывают и возвращают каталог.
  setItems(items: IProduct[]): void {
    this.items = items;
    this.events.emit("catalog:changed");
  }

  getItems(): IProduct[] {
    return this.items;
  }

  //getItem ищет товар по id.
  getItem(id: string): IProduct | undefined {
    return this.items.find((item) => item.id === id);
  }

  //setSelectedProduct и getSelectedProduct сохраняют и возвращают выбранный товар.
  setSelectedProduct(product: IProduct): void {
    this.selectedProduct = product;
    this.events.emit("product:selected");
  }

  getSelectedProduct(): IProduct | null {
    return this.selectedProduct;
  }
}
