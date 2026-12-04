import "./scss/styles.scss";
import { Api } from "./components/base/Api";
import { ShopApi } from "./components/Communication/ShopApi";
import { Products } from "./components/Models/Products";
import { API_URL } from "./utils/constants";
import { EventEmitter } from "./components/base/Events";
import { CatalogCard } from "./components/View/CatalogCard";
import { HeaderView } from "./components/View/HeaderView";
import { CatalogView } from "./components/View/CatalogView";
import { Basket } from "./components/Models/Basket";
import { Modal } from "./components/View/Modal";
import { PreviewCard } from "./components/View/PreviewCard";
import { BasketCard } from "./components/View/BasketCard";
import { BasketView } from "./components/View/BasketView";
import { Buyer } from "./components/Models/Buyer";
import { OrderForm } from "./components/View/OrderForm";
import { ContactsForm } from "./components/View/ContactsForm";
import { Success } from "./components/View/Success";
import type { IOrder } from "./types";

const api = new Api(API_URL);
const shopApi = new ShopApi(api);
const events = new EventEmitter();
const products = new Products(events);
const headerElement = document.querySelector<HTMLElement>(".header");
const catalogElement = document.querySelector<HTMLElement>(".gallery");

if (!headerElement) {
  throw new Error("Не найден элемент шапки");
}

if (!catalogElement) {
  throw new Error("Не найден каталог товаров");
}

const headerView = new HeaderView(headerElement, events);
const catalogView = new CatalogView(catalogElement);
const basket = new Basket(events);
const buyer = new Buyer(events);
headerView.setBasketCounter(basket.getCount());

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
const previewElement =
  previewTemplate.content.firstElementChild?.cloneNode(true);

if (!(previewElement instanceof HTMLElement)) {
  throw new Error("Не удалось создать подробную карточку");
}

const preview = new PreviewCard(previewElement, () => {
  events.emit("basket:item-toggle");
});

const basketTemplate = document.querySelector<HTMLTemplateElement>("#basket");
const basketCardTemplate =
  document.querySelector<HTMLTemplateElement>("#card-basket");

if (!basketTemplate) {
  throw new Error("Не найден шаблон корзины");
}

if (!basketCardTemplate) {
  throw new Error("Не найден шаблон карточки корзины");
}

const orderTemplate = document.querySelector<HTMLTemplateElement>("#order");
const contactsTemplate =
  document.querySelector<HTMLTemplateElement>("#contacts");
const successTemplate = document.querySelector<HTMLTemplateElement>("#success");

if (!orderTemplate) {
  throw new Error("Не найден шаблон формы заказа");
}

if (!contactsTemplate) {
  throw new Error("Не найден шаблон формы контактов");
}

if (!successTemplate) {
  throw new Error("Не найден шаблон успешного заказа");
}

const basketTemplateContent = basketTemplate.content;
const basketCardTemplateContent = basketCardTemplate.content;
const basketElement = basketTemplateContent.firstElementChild?.cloneNode(true);

if (!(basketElement instanceof HTMLElement)) {
  throw new Error("Не удалось создать содержимое корзины");
}

const basketView = new BasketView(basketElement, events);
const orderTemplateContent = orderTemplate.content;
const contactsTemplateContent = contactsTemplate.content;
const successTemplateContent = successTemplate.content;

const successElement =
  successTemplateContent.firstElementChild?.cloneNode(true);

if (!(successElement instanceof HTMLElement)) {
  throw new Error("Не удалось создать окно успешного заказа");
}

const successView = new Success(successElement, events);

function cloneForm(template: DocumentFragment): HTMLFormElement {
  const element = template.firstElementChild?.cloneNode(true);

  if (!(element instanceof HTMLFormElement)) {
    throw new Error("Не удалось создать форму оформления");
  }

  return element;
}

const orderForm = new OrderForm(cloneForm(orderTemplateContent), events);
const contactsForm = new ContactsForm(
  cloneForm(contactsTemplateContent),
  events,
);

function renderBasket(): HTMLElement {
  const cardElement = basketCardTemplateContent.firstElementChild;

  if (!cardElement) {
    throw new Error("Шаблон карточки корзины пуст");
  }

  const cards = basket.getItems().map((product, index) => {
    const element = cardElement.cloneNode(true);

    if (!(element instanceof HTMLElement)) {
      throw new Error("Не удалось создать карточку корзины");
    }

    const card = new BasketCard(element, () => {
      events.emit("basket:item-remove", { id: product.id });
    });

    return card.renderProduct(product, index + 1);
  });

  return basketView.renderBasket(cards, basket.getTotal());
}

function getOrderErrors(): string[] {
  const errors = buyer.validate();

  return [errors.payment, errors.address].filter(
    (message): message is string => message !== undefined,
  );
}

function getContactsErrors(): string[] {
  const errors = buyer.validate();

  return [errors.email, errors.phone].filter(
    (message): message is string => message !== undefined,
  );
}

function updateBuyerForms(): void {
  const data = buyer.getData();
  const orderErrors = getOrderErrors();
  const contactsErrors = getContactsErrors();

  orderForm.setAddress(data.address);
  orderForm.setPayment(data.payment);
  orderForm.setState(orderErrors.length === 0, orderErrors.join(". "));

  contactsForm.setEmail(data.email);
  contactsForm.setPhone(data.phone);
  contactsForm.setState(contactsErrors.length === 0, contactsErrors.join(". "));
}

updateBuyerForms();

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

  modal.open(preview.renderProduct(product, basket.hasItem(product.id)));
});

events.on("basket:item-toggle", () => {
  const product = products.getSelectedProduct();

  if (!product) {
    throw new Error("Не выбран товар для просмотра");
  }

  if (basket.hasItem(product.id)) {
    basket.removeItem(product.id);
  } else {
    basket.addItem(product);
  }

  modal.close();
});

events.on<{ id: string }>("basket:item-remove", ({ id }) => {
  basket.removeItem(id);
});

events.on("basket:open", () => {
  modal.open(basketView.render());
});

events.on("basket:changed", () => {
  headerView.setBasketCounter(basket.getCount());
  renderBasket();
});

events.on<{ field: string; value: string }>(
  "order:field-change",
  ({ field, value }) => {
    if (field === "payment") {
      if (value !== "card" && value !== "cash") {
        throw new Error("Неизвестный способ оплаты");
      }

      buyer.setData({ payment: value });
    } else if (field === "address") {
      buyer.setData({ address: value });
    } else if (field === "email") {
      buyer.setData({ email: value });
    } else if (field === "phone") {
      buyer.setData({ phone: value });
    } else {
      throw new Error(`Неизвестное поле формы: ${field}`);
    }
  },
);

events.on("buyer:changed", updateBuyerForms);

events.on("order:start", () => {
  modal.open(orderForm.render());
});

events.on("order:contacts", () => {
  modal.open(contactsForm.render());
});

events.on("order:submit", () => {
  const buyerData = buyer.getData();
  const order: IOrder = {
    ...buyerData,
    items: basket.getItems().map((item) => item.id),
    total: basket.getTotal(),
  };

  shopApi.createOrder(order).then(
    (response) => {
      basket.clear();
      buyer.clear();
      modal.open(successView.renderSuccess(response.total));
    },
    (error: unknown) => {
      const message =
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Неизвестная ошибка";
      const errors = getContactsErrors();

      contactsForm.setState(
        errors.length === 0,
        `Не удалось оформить заказ: ${message}`,
      );
      console.error("Не удалось оформить заказ:", error);
    },
  );
});

events.on("success:close", () => {
  modal.close();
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

    const card = new CatalogCard(element, () => {
      events.emit("card:select", { id: product.id });
    });
    return card.renderProduct(product);
  });

  catalogView.renderCatalog(cards);
});

shopApi
  .getProductList()
  .then((response) => {
    products.setItems(response.items);
  })
  .catch((error: unknown) => {
    console.error("Не удалось получить каталог товаров:", error);
  });
