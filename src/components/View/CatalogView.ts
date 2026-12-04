import { Component } from "../base/Component";

export class CatalogView extends Component<HTMLElement> {
  constructor(container: HTMLElement) {
    super(container);
  }

  renderCatalog(cards: HTMLElement[]): void {
    this.container.replaceChildren(...cards);
  }
}
