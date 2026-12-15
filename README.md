# 💱 Конвертер валют (Currency Converter)

Минималистичный сайт для конвертации валют с интеграцией API и **избранными валютами**.
Учебный проект: студент **Baiel**, группа **SCA-25A**.

| | |
|---|---|
| 🌐 Сайт | https://steammaestro-maker.github.io/Currency-Converter/ |
| 🎚️ Презентация | https://docs.google.com/presentation/d/1uGLWD0BjLrd3EUqY7LAtvGJbrEOZPiFaJ1YKhQvX-WM/edit?usp=sharing |
| 🎨 Дизайн (Figma) | https://www.figma.com/design/bqDnytN83Y61daPBXkmU48 |

> Ссылки на сайт и репозиторий актуальны после публикации на GitHub Pages (см. раздел «Деплой»).

## Возможности

- Конвертация суммы между 160+ валютами, включая **KGS (сом)**.
- Кнопка ⇄ — поменять валюты местами.
- Курс 1 единицы (например, `1 USD = 87,45 KGS`) и дата обновления курсов.
- **Избранные валюты**:
  - звёздочка ★ рядом с выбранной валютой добавляет/убирает её из избранного;
  - быстрые кнопки-чипы для избранных валют (нажатие выбирает валюту «из»);
  - список «Курс к …» показывает курсы избранных валют к выбранной; нажатие на строку выбирает валюту «в»;
  - избранное сохраняется в `localStorage` и остаётся после перезагрузки.
- Светлая и тёмная тема (переключатель, учитывается системная тема, выбор сохраняется).
- Обработка ошибок: нет интернета / API недоступен (показываются последние сохранённые курсы), неверная сумма.
- Адаптивная вёрстка (мобильный фрейм 390 px, на десктопе по центру).

## Технологии

HTML5 · CSS3 (Flexbox, CSS-переменные) · JavaScript (`fetch`, `async/await`, `Intl`) · localStorage · шрифт Manrope (Google Fonts).
Сборщики и фреймворки не нужны.

## API

Используется бесплатный **Open Access** эндпоинт [ExchangeRate-API](https://www.exchangerate-api.com/docs/free):

```
GET https://open.er-api.com/v6/latest/USD
```

- Ключ API и регистрация не нужны.
- Курсы обновляются раз в день; по условиям сервиса внизу страницы указана ссылка на источник («Rates by Exchange Rate API»).
- Ответ (JSON): `result`, `time_last_update_unix`, `rates` — объект `{ "EUR": 0.85, "KGS": 87.45, ... }`.
- Курс между любыми валютами считается как `rates[to] / rates[from]`, поэтому смена валют и пересчёт происходят мгновенно, без новых запросов.
- Ответ кэшируется в `localStorage` на 1 час.

## Установка и запуск

Установка зависимостей не требуется.

```bash
git clone https://github.com/Steammaestro-maker/Currency-Converter.git
cd Currency-Converter
```

Запуск — любым из способов:

1. Открыть `index.html` двойным кликом в браузере.
2. Через VS Code: расширение **Live Server** → *Open with Live Server*.
3. Через терминал: `python3 -m http.server 8000` и открыть http://localhost:8000.

Нужен доступ в интернет (для загрузки курсов и шрифта).

## Структура проекта

```
Currency-Converter/
├── index.html   # структура страницы
├── style.css    # оформление, адаптивность, светлая/тёмная тема
├── script.js    # логика и работа с API
└── README.md
```

Ключевые функции `script.js`: `getJSON()`, `loadRates()`, `applyRates()`, `rateOf()`, `render()`, `renderChips()`, `renderList()`, `toggleFavorite()`, `setTheme()`.

## Деплой на GitHub Pages

```bash
git init
git add .
git commit -m "Currency Converter"
git branch -M main
git remote add origin https://github.com/Steammaestro-maker/Currency-Converter.git
git push -u origin main
```

Затем в репозитории: **Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)` → Save**.
Через минуту сайт откроется по адресу `https://steammaestro-maker.github.io/Currency-Converter/`.

## Дизайн

Макет сделан в Figma (мобильный фрейм 390 px, Auto layout, светлая и тёмная версии), вёрстка выполнена строго по нему.

Палитра (светлая тема): `#F4F6F8` фон · `#FFFFFF` карточки · `#14181F` текст · `#5F6877` вторичный текст · `#E2E6EB` линии · `#2F6FED` акцент.

## Источник данных

Rates by [Exchange Rate API](https://www.exchangerate-api.com).
