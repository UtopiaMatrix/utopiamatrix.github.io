const translations = {
  en: {
    title: "Utopia Matrix — Independent Developer & Publisher",
    skip: "Skip to content",
    navigation: "Main navigation",
    language: "Language",
    home: "Home",
    games: "Games",
    apps: "Apps",
    about: "About",
    support: "Support",
    privacy: "Privacy",
    contacts: "Contacts",
    slogan: "Create without limits",
    description: "An independent developer and publisher of games, mobile apps, and software.",
    exploreGames: "Explore games",
    viewApps: "View apps",
    gamesEmpty: "No games are listed yet.",
    appsEmpty: "No apps are listed yet.",
    aboutText: "Utopia Matrix is an independent brand that develops and publishes digital products, including games, mobile apps, and software.",
    supportText: "For help with a product, email us with the product name and a description of the issue.",
    privacyText: "App-specific privacy policies will be published here after each app’s functionality has been audited.",
    backTop: "Back to top",
    development: "In development",
    released: "Released",
  },
  ru: {
    title: "Utopia Matrix — независимый разработчик и издатель",
    skip: "К основному содержанию",
    navigation: "Основная навигация",
    language: "Язык",
    home: "Главная",
    games: "Игры",
    apps: "Приложения",
    about: "О нас",
    support: "Поддержка",
    privacy: "Конфиденциальность",
    contacts: "Контакты",
    slogan: "Создавай без границ",
    description: "Независимый разработчик и издатель игр, мобильных приложений и программного обеспечения.",
    exploreGames: "Смотреть игры",
    viewApps: "Смотреть приложения",
    gamesEmpty: "В каталоге пока нет игр.",
    appsEmpty: "В каталоге пока нет приложений.",
    aboutText: "Utopia Matrix — независимый бренд, который разрабатывает и публикует цифровые продукты: игры, мобильные приложения и программное обеспечение.",
    supportText: "Если вам нужна помощь, напишите нам и укажите название продукта и описание проблемы.",
    privacyText: "Политика конфиденциальности каждого приложения будет опубликована здесь после аудита его функциональности.",
    backTop: "Наверх",
    development: "В разработке",
    released: "Выпущено",
  },
};

const languageKey = "utopia-matrix-language";
const languageButtons = document.querySelectorAll("[data-lang]");
const navigation = document.querySelectorAll(".navigation a");

function savedLanguage() {
  try {
    return localStorage.getItem(languageKey) === "ru" ? "ru" : "en";
  } catch {
    return "en";
  }
}

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function localizedLink(label, url) {
  try {
    const destination = new URL(url, location.href);
    if (destination.protocol !== "https:" && destination.origin !== location.origin) return null;
    const link = element("a", label, "text-link");
    link.href = destination.href;
    return link;
  } catch {
    return null;
  }
}

function productCard(product, language, copy) {
  const item = element("li", "", "entry");
  item.append(element("h3", product.name[language]), element("p", product.description[language]));
  if (["development", "released"].includes(product.status)) {
    item.append(element("span", copy[product.status], "entry-status"));
  }
  const links = element("div", "", "entry-links");
  for (const store of product.links ?? []) {
    const link = localizedLink(store.label[language], store.url);
    if (link) links.append(link);
  }
  if (links.childElementCount) item.append(links);
  return item;
}

function renderCatalog(language, copy) {
  for (const kind of ["games", "apps"]) {
    const list = document.getElementById(kind + "-list");
    list.replaceChildren(...catalog[kind].map((product) => productCard(product, language, copy)));
    list.hidden = list.childElementCount === 0;
    document.getElementById(kind + "-empty").hidden = !list.hidden;
  }

  const policies = document.getElementById("privacy-list");
  policies.replaceChildren();
  for (const policy of catalog.privacy) {
    const link = localizedLink(policy.name[language], policy.url);
    if (!link) continue;
    const item = element("li", "");
    item.append(link);
    policies.append(item);
  }
  policies.hidden = policies.childElementCount === 0;
}

function setLanguage(language) {
  const copy = translations[language];
  document.documentElement.lang = language;
  document.title = copy.title;
  document.querySelector('meta[name="description"]').content = copy.description;
  document.querySelector('meta[property="og:title"]').content = copy.title;
  document.querySelector('meta[property="og:description"]').content = copy.description;
  for (const node of document.querySelectorAll("[data-text]")) {
    node.textContent = copy[node.dataset.text];
  }
  for (const node of document.querySelectorAll("[data-label]")) {
    node.setAttribute("aria-label", copy[node.dataset.label]);
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  }
  renderCatalog(language, copy);
}

function updateNavigation() {
  for (const link of navigation) {
    if (link.hash === (location.hash || "#home")) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

for (const button of languageButtons) {
  button.addEventListener("click", () => {
    setLanguage(button.dataset.lang);
    try {
      localStorage.setItem(languageKey, button.dataset.lang);
    } catch {
      // Switching still works when browser storage is unavailable.
    }
  });
}

window.addEventListener("hashchange", updateNavigation);
setLanguage(savedLanguage());
updateNavigation();
