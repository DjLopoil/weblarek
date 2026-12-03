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
import { Buyer } from "./components/Models/Buyer";
import { OrderForm } from "./components/View/OrderForm";
import { ContactsForm } from "./components/View/ContactsForm";
import { Success } from "./components/View/Success";
import type { IOrder } from "./types";

const api = new Api(API_URL);
const shopApi = new ShopApi(api);
const events = new EventEmitter();
const products = new Products(events);
const page = new Page(document.body, events);
const basket = new Basket(events);
const buyer = new Buyer(events);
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
const orderTemplateContent = orderTemplate.content;
const contactsTemplateContent = contactsTemplate.content;
const successTemplateContent = successTemplate.content;

let basketIsOpen = false;
let activeOrderStep: "order" | "contacts" | null = null;
let orderForm: OrderForm | null = null;
let contactsForm: ContactsForm | null = null;

function cloneForm(template: DocumentFragment): HTMLFormElement {
  const element = template.firstElementChild?.cloneNode(true);

  if (!(element instanceof HTMLFormElement)) {
    throw new Error("Не удалось создать форму оформления");
  }

  return element;
}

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
  if (activeOrderStep === "order" && orderForm) {
    const data = buyer.getData();
    const errors = getOrderErrors();

    orderForm.setPayment(data.payment);
    orderForm.setState(errors.length === 0, errors.join(". "));
  }

  if (activeOrderStep === "contacts" && contactsForm) {
    const errors = getContactsErrors();
    contactsForm.setState(errors.length === 0, errors.join(". "));
  }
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
  activeOrderStep = null;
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
  orderForm = new OrderForm(cloneForm(orderTemplateContent), events);
  activeOrderStep = "order";

  const data = buyer.getData();
  const errors = getOrderErrors();

  orderForm.setAddress(data.address);
  orderForm.setPayment(data.payment);
  orderForm.setState(errors.length === 0, errors.join(". "));

  basketIsOpen = false;
  modal.open(orderForm.render());
});

events.on("order:contacts", () => {
  contactsForm = new ContactsForm(cloneForm(contactsTemplateContent), events);
  activeOrderStep = "contacts";

  const data = buyer.getData();
  const errors = getContactsErrors();

  contactsForm.setEmail(data.email);
  contactsForm.setPhone(data.phone);
  contactsForm.setState(errors.length === 0, errors.join(". "));

  modal.open(contactsForm.render());
});

events.on("order:submit", () => {
  if (!contactsForm) {
    throw new Error("Форма контактов не создана");
  }

  const validationErrors = Object.values(buyer.validate()).filter(
    (message): message is string => message !== undefined,
  );

  if (validationErrors.length > 0) {
    contactsForm.setState(false, validationErrors.join(". "));
    return;
  }

  const buyerData = buyer.getData();
  const order: IOrder = {
    ...buyerData,
    items: basket.getItems().map((item) => item.id),
    total: basket.getTotal(),
  };

  contactsForm.setState(false, "");

  shopApi.createOrder(order).then(
    (response) => {
      basketIsOpen = false;
      activeOrderStep = null;
      basket.clear();
      buyer.clear();

      const successElement = successTemplateContent.firstElementChild;

      if (!successElement) {
        throw new Error("Шаблон успешного заказа пуст");
      }

      const element = successElement.cloneNode(true);

      if (!(element instanceof HTMLElement)) {
        throw new Error("Не удалось создать окно успешного заказа");
      }

      const success = new Success(element, events);
      modal.open(success.renderSuccess(response.total));
    },
    (error: unknown) => {
      const message =
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Неизвестная ошибка";
      const errors = getContactsErrors();

      contactsForm?.setState(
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
