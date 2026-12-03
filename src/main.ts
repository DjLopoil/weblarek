import "./scss/styles.scss";
import { Api } from "./components/base/Api";
import { ShopApi } from "./components/Communication/ShopApi";
import { Products } from "./components/Models/Products";
import { API_URL } from "./utils/constants";
import { EventEmitter } from "./components/base/Events";
import { CatalogCard } from "./components/View/CatalogCard";
import { Page } from "./components/View/Page";

const api = new Api(API_URL);
const shopApi = new ShopApi(api);
const events = new EventEmitter();
const products = new Products(events);
const page = new Page(document.body, events);

const cardTemplate =
  document.querySelector<HTMLTemplateElement>("#card-catalog");

if (!cardTemplate) {
  throw new Error("Не найден шаблон карточки каталога");
}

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
