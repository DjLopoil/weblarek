import "./scss/styles.scss";
import { Api } from "./components/base/Api";
import { ShopApi } from "./components/Communication/ShopApi";
import { Products } from "./components/Models/Products";
import { API_URL } from "./utils/constants";
import { EventEmitter } from "./components/base/Events";
import { CatalogCard } from "./components/View/CatalogCard";
import { Page } from "./components/View/Page";
import { Basket } from "./components/Models/Basket";
import { Modal } from "./components/View/Modal";
import { PreviewCard } from "./components/View/PreviewCard";
import { BasketCard } from "./components/View/BasketCard";
import { BasketView } from "./components/View/BasketView";

const api = new Api(API_URL);
const shopApi = new ShopApi(api);
const events = new EventEmitter();
const products = new Products(events);
const page = new Page(document.body, events);
const basket = new Basket(events);
page.setBasketCounter(basket.getCount());

const modalElement = document.querySelector<HTMLElement>("#modal-container");
const previewTemplate =
  document.querySelector<HTMLTemplateElement>("#card-preview");

if (!modalElement) {
  throw new Error("Не найден контейнер модального окна");
}

if (!previewTemplate) {
  throw new Error("Не найден шаблон подробной карточки");
}

const modal = new Modal(modalElement, events);

const basketTemplate = document.querySelector<HTMLTemplateElement>("#basket");
const basketCardTemplate =
  document.querySelector<HTMLTemplateElement>("#card-basket");

if (!basketTemplate) {
  throw new Error("Не найден шаблон корзины");
}

if (!basketCardTemplate) {
  throw new Error("Не найден шаблон карточки корзины");
}

const basketTemplateContent = basketTemplate.content;
const basketCardTemplateContent = basketCardTemplate.content;

let basketIsOpen = false;

function renderBasket(): HTMLElement {
  const basketElement = basketTemplateContent.firstElementChild;
  const cardElement = basketCardTemplateContent.firstElementChild;

  if (!basketElement || !cardElement) {
    throw new Error("Шаблон корзины или карточки корзины пуст");
  }

  const basketContainer = basketElement.cloneNode(true);

  if (!(basketContainer instanceof HTMLElement)) {
    throw new Error("Не удалось создать содержимое корзины");
  }

  const cards = basket.getItems().map((product, index) => {
    const element = cardElement.cloneNode(true);

    if (!(element instanceof HTMLElement)) {
      throw new Error("Не удалось создать карточку корзины");
    }

    const card = new BasketCard(element, events);
    return card.renderProduct(product, index + 1);
  });

  const view = new BasketView(basketContainer, events);
  return view.renderBasket(cards, basket.getTotal());
}

const cardTemplate =
  document.querySelector<HTMLTemplateElement>("#card-catalog");

if (!cardTemplate) {
  throw new Error("Не найден шаблон карточки каталога");
}

events.on<{ id: string }>("card:select", ({ id }) => {
  const product = products.getItem(id);

  if (!product) {
    throw new Error(`Товар с id ${id} не найден`);
  }

  products.setSelectedProduct(product);
});

events.on("product:selected", () => {
  const product = products.getSelectedProduct();

  if (!product) {
    throw new Error("Не выбран товар для просмотра");
  }

  const templateCard = previewTemplate.content.firstElementChild;

  if (!templateCard) {
    throw new Error("Шаблон подробной карточки пуст");
  }

  const element = templateCard.cloneNode(true);

  if (!(element instanceof HTMLElement)) {
    throw new Error("Не удалось создать подробную карточку");
  }

  const preview = new PreviewCard(element, events);
  modal.open(preview.renderProduct(product, basket.hasItem(product.id)));
});

events.on<{ id: string }>("basket:item-add", ({ id }) => {
  const product = products.getItem(id);

  if (!product) {
    throw new Error(`Товар с id ${id} не найден`);
  }

  if (!basket.hasItem(id)) {
    basket.addItem(product);
  }

  modal.close();
});

events.on<{ id: string }>("basket:item-remove", ({ id }) => {
  basket.removeItem(id);

  if (!basketIsOpen) {
    modal.close();
  }
});

events.on("modal:close", () => {
  basketIsOpen = false;
  modal.close();
});

events.on("basket:open", () => {
  basketIsOpen = true;
  modal.open(renderBasket());
});

events.on("basket:changed", () => {
  page.setBasketCounter(basket.getCount());

  if (basketIsOpen) {
    modal.open(renderBasket());
  }
});

events.on("catalog:changed", () => {
  const templateCard = cardTemplate.content.firstElementChild;

  if (!templateCard) {
    throw new Error("Шаблон карточки каталога пуст");
  }

  const cards = products.getItems().map((product) => {
    const element = templateCard.cloneNode(true);

    if (!(element instanceof HTMLElement)) {
      throw new Error("Не удалось создать карточку товара");
    }

    const card = new CatalogCard(element, events);
    return card.renderProduct(product);
  });

  page.renderCatalog(cards);
});

shopApi
  .getProductList()
  .then((response) => {
    products.setItems(response.items);
  })
  .catch((error: unknown) => {
    console.error("Не удалось получить каталог товаров:", error);
  });
