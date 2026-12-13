"use strict";

const buttonAuth = document.querySelector(".button-auth");
const modalAuth = document.querySelector(".modal-auth");
const closeAuth = document.querySelector(".close-auth");
const logInForm = document.querySelector("#logInForm");
const loginInput = document.querySelector("#login");
const passwordInput = document.querySelector("#password");
const userName = document.querySelector(".user-name");
const buttonOut = document.querySelector(".button-out");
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

const getData = async function (url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Помилка за адресою ${url}, статус помилки ${response.status}`,
    );
  }
  return await response.json();
};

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
  card.id = id;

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
        <button class="button button-primary button-add-cart">
          <span class="button-card-text">У кошик</span>
          <span class="button-cart-svg"></span>
        </button>
        <strong class="card-price-bold">${price} ₴</strong>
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

loginInput.addEventListener("input", () => {
  loginInput.style.borderColor = "";
  loginInput.style.borderStyle = "";
});

passwordInput.addEventListener("input", () => {
  passwordInput.style.borderColor = "";
  passwordInput.style.borderStyle = "";
});

modalAuth.addEventListener("click", (event) => {
  if (event.target.classList.contains("is-open")) {
    toggleModalAuth();
  }
});

if (cardsRestaurants) {
  cardsRestaurants.addEventListener("click", openGoods);
  getData("./db/partners.json").then((data) => {
    data.forEach(createCardRestaurant);
  });
}

if (logo) {
  logo.addEventListener("click", (event) => {
    event.preventDefault();
    showRestaurants();
  });
}

checkAuth();
