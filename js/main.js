"use strict";

const buttonAuth = document.querySelector(".button-auth");
const modalAuth = document.querySelector(".modal-auth");
const closeAuth = document.querySelector(".close-auth");
const logInForm = document.querySelector("#logInForm");
const loginInput = document.querySelector("#login");
const passwordInput = document.querySelector("#password");
const userName = document.querySelector(".user-name");
const buttonOut = document.querySelector(".button-out");
const cartButton = document.querySelector("#cart-button");
const modal = document.querySelector(".modal-cart");
const close = document.querySelector(".close");
const modalBody = document.querySelector(".modal-cart .modal-body");
const modalPrice = document.querySelector(".modal-pricetag");
const buttonClearCart = document.querySelector(".clear-cart");
const logo = document.querySelector(".logo");
const containerPromo = document.querySelector(".container-promo");
const restaurants = document.querySelector(".restaurants");
const menu = document.querySelector(".menu");
const cardsRestaurants = document.querySelector(".cards-restaurants");
const cardsMenu = document.querySelector(".cards-menu");
const restaurantTitle = document.querySelector(".restaurant-title");
const rating = document.querySelector(".menu .rating");
const minPrice = document.querySelector(".menu .price");
const category = document.querySelector(".menu .category");

let login = localStorage.getItem("gloDelivery");

const cart = JSON.parse(localStorage.getItem("gloDeliveryCart")) || [];

function saveCart() {
  localStorage.setItem("gloDeliveryCart", JSON.stringify(cart));
}

const getData = async function (url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Помилка за адресою ${url}, статус помилки ${response.status}`,
    );
  }
  return await response.json();
};

function toggleModal() {
  const isOpen = modal.classList.toggle("is-open");
  if (isOpen) {
    disableScroll();
  } else {
    enableScroll();
  }
}

function toggleModalAuth() {
  const isOpen = modalAuth.classList.toggle("is-open");
  loginInput.style.borderColor = "";
  loginInput.style.borderStyle = "";
  passwordInput.style.borderColor = "";
  passwordInput.style.borderStyle = "";
  logInForm.reset();

  if (isOpen) {
    disableScroll();
  } else {
    enableScroll();
  }
}

function showRestaurants() {
  if (!restaurants || !menu) return;
  if (containerPromo) {
    containerPromo.classList.remove("hide");
  }
  restaurants.classList.remove("hide");
  menu.classList.add("hide");
}

function authorized() {
  function logOut() {
    login = null;
    localStorage.removeItem("gloDelivery");
    buttonAuth.style.display = "";
    userName.style.display = "";
    buttonOut.style.display = "";
    cartButton.style.display = "";
    userName.textContent = "";
    logInForm.reset();
    buttonOut.removeEventListener("click", logOut);
    checkAuth();
    showRestaurants();
  }

  userName.textContent = login;
  buttonAuth.style.display = "none";
  userName.style.display = "inline";
  buttonOut.style.display = "flex";
  cartButton.style.display = "flex";
  buttonOut.addEventListener("click", logOut);
}

function notAuthorized() {
  function logIn(event) {
    event.preventDefault();

    const loginValue = loginInput.value.trim();
    const passwordValue = passwordInput.value.trim();

    if (loginValue && passwordValue) {
      login = loginValue;
      localStorage.setItem("gloDelivery", login);
      toggleModalAuth();
      buttonAuth.removeEventListener("click", toggleModalAuth);
      closeAuth.removeEventListener("click", toggleModalAuth);
      logInForm.removeEventListener("submit", logIn);
      logInForm.reset();
      checkAuth();
    } else {
      if (!loginValue) {
        loginInput.style.borderColor = "#ff0000";
        loginInput.style.borderStyle = "solid";
        loginInput.value = "";
      }
      if (!passwordValue) {
        passwordInput.style.borderColor = "#ff0000";
        passwordInput.style.borderStyle = "solid";
        passwordInput.value = "";
      }
    }
  }

  buttonAuth.addEventListener("click", toggleModalAuth);
  closeAuth.addEventListener("click", toggleModalAuth);
  logInForm.addEventListener("submit", logIn);
}

function checkAuth() {
  if (login) {
    authorized();
  } else {
    notAuthorized();
  }
}

function createCardRestaurant({
  image,
  kitchen,
  name,
  price,
  products,
  stars,
  time_of_delivery: timeOfDelivery,
}) {
  const card = `
    <a class="card card-restaurant" data-products="${products}" data-name="${name}" data-stars="${stars}" data-price="${price}" data-kitchen="${kitchen}">
      <img src="${image}" alt="image" class="card-image" />
      <div class="card-text">
        <div class="card-heading">
          <h3 class="card-title">${name}</h3>
          <span class="card-tag tag">${timeOfDelivery} хв</span>
        </div>
        <div class="card-info">
          <div class="rating">${stars}</div>
          <div class="price">від ${price} ₴</div>
          <div class="category">${kitchen}</div>
        </div>
      </div>
    </a>
  `;

  cardsRestaurants.insertAdjacentHTML("beforeend", card);
}

function createCardGood({ description, id, image, name, price }) {
  const card = document.createElement("div");
  card.className = "card";

  card.insertAdjacentHTML(
    "beforeend",
    `
    <img src="${image}" alt="image" class="card-image" />
    <div class="card-text">
      <div class="card-heading">
        <h3 class="card-title card-title-reg">${name}</h3>
      </div>
      <div class="card-info">
        <div class="ingredients">${description}</div>
      </div>
      <div class="card-buttons">
        <button class="button button-primary button-add-cart" id="${id}">
          <span class="button-card-text">У кошик</span>
          <span class="button-cart-svg"></span>
        </button>
        <strong class="card-price card-price-bold">${price} ₴</strong>
      </div>
    </div>
  `,
  );

  cardsMenu.insertAdjacentElement("beforeend", card);
}

function openGoods(event) {
  const restaurant = event.target.closest(".card-restaurant");

  if (!restaurant) return;

  if (!login) {
    toggleModalAuth();
    return;
  }

  cardsMenu.textContent = "";
  if (containerPromo) {
    containerPromo.classList.add("hide");
  }
  restaurants.classList.add("hide");
  menu.classList.remove("hide");

  restaurantTitle.textContent = restaurant.dataset.name;
  rating.textContent = restaurant.dataset.stars;
  minPrice.textContent = `від ${restaurant.dataset.price} ₴`;
  category.textContent = restaurant.dataset.kitchen;

  getData(`./db/${restaurant.dataset.products}`).then((data) => {
    data.forEach(createCardGood);
  });
}

function addToCart(e) {
  const target = e.target;
  const buttonAddToCart = target.closest(".button-add-cart");

  if (buttonAddToCart) {
    const card = target.closest(".card");
    const title = card.querySelector(".card-title-reg").textContent;
    const cost = card.querySelector(".card-price").textContent;
    const id = buttonAddToCart.id;

    const food = cart.find((item) => item.id === id);

    if (food) {
      food.count += 1;
    } else {
      cart.push({
        id,
        title,
        cost,
        count: 1,
      });
    }

    saveCart();
  }
}

function renderCart() {
  modalBody.textContent = "";

  cart.forEach(({ id, title, cost, count }) => {
    const itemCart = `
      <div class="food-row">
        <span class="food-name">${title}</span>
        <strong class="food-price">${cost}</strong>
        <div class="food-counter">
          <button class="counter-button counter-minus" data-id="${id}">-</button>
          <span class="counter">${count}</span>
          <button class="counter-button counter-plus" data-id="${id}">+</button>
        </div>
      </div>
    `;

    modalBody.insertAdjacentHTML("afterbegin", itemCart);
  });

  const totalPrice = cart.reduce((result, item) => {
    return result + parseFloat(item.cost) * item.count;
  }, 0);

  modalPrice.textContent = `${totalPrice} ₴`;
}

function changeCount(e) {
  const target = e.target;

  if (target.classList.contains("counter-button")) {
    const food = cart.find((item) => item.id === target.dataset.id);
    if (!food) return;

    if (target.classList.contains("counter-minus")) {
      food.count--;
      if (food.count === 0) {
        cart.splice(cart.indexOf(food), 1);
      }
    }
    if (target.classList.contains("counter-plus")) food.count++;

    saveCart();
    renderCart();
  }
}

loginInput.addEventListener("input", () => {
  loginInput.style.borderColor = "";
  loginInput.style.borderStyle = "";
});

passwordInput.addEventListener("input", () => {
  passwordInput.style.borderColor = "";
  passwordInput.style.borderStyle = "";
});

modalAuth.addEventListener("click", (e) => {
  if (e.target.classList.contains("is-open")) {
    toggleModalAuth();
  }
});

modal.addEventListener("click", (e) => {
  if (e.target.classList.contains("is-open")) {
    toggleModal();
  }
});

cartButton.addEventListener("click", () => {
  renderCart();
  toggleModal();
});

close.addEventListener("click", toggleModal);
modalBody.addEventListener("click", changeCount);

buttonClearCart.addEventListener("click", () => {
  cart.length = 0;
  saveCart();
  renderCart();
});

if (cardsMenu) {
  cardsMenu.addEventListener("click", addToCart);
}

if (cardsRestaurants) {
  cardsRestaurants.addEventListener("click", openGoods);
  getData("./db/partners.json").then((data) => {
    data.forEach(createCardRestaurant);
  });
}

if (logo) {
  logo.addEventListener("click", (e) => {
    e.preventDefault();
    showRestaurants();
  });
}

checkAuth();
