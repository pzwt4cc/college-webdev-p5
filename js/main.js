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

let login = localStorage.getItem("gloDelivery");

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

function createCardRestaurant() {
  const card = `
    <a class="card card-restaurant">
      <img src="img/pizza-plus/preview.jpg" alt="image" class="card-image" />
      <div class="card-text">
        <div class="card-heading">
          <h3 class="card-title">Піца плюс</h3>
          <span class="card-tag tag">50 хвилин</span>
        </div>
        <div class="card-info">
          <div class="rating">4.5</div>
          <div class="price">від 200 ₴</div>
          <div class="category">Піца</div>
        </div>
      </div>
    </a>
  `;

  cardsRestaurants.insertAdjacentHTML("beforeend", card);
}

function createCardGood() {
  const card = document.createElement("div");
  card.className = "card";

  card.insertAdjacentHTML(
    "beforeend",
    `
    <img src="img/pizza-plus/pizza-vesuvius.jpg" alt="image" class="card-image" />
    <div class="card-text">
      <div class="card-heading">
        <h3 class="card-title card-title-reg">Піца Везувій</h3>
      </div>
      <div class="card-info">
        <div class="ingredients">
          Соус томатний, сир «Моцарелла», шинка, пепероні, перець «Халапіння», соус «Тобаско», томати.
        </div>
      </div>
      <div class="card-buttons">
        <button class="button button-primary button-add-cart">
          <span class="button-card-text">У кошик</span>
          <span class="button-cart-svg"></span>
        </button>
        <strong class="card-price-bold">545 ₴</strong>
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

  createCardGood();
  createCardGood();
  createCardGood();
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
  createCardRestaurant();
  createCardRestaurant();
  createCardRestaurant();
}

if (logo) {
  logo.addEventListener("click", (event) => {
    event.preventDefault();
    showRestaurants();
  });
}

checkAuth();
