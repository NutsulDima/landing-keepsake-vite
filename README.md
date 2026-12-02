# Keepsake — landing на Vite + Pug + SCSS

Лендінг Keepsake (з лабораторної №7, завдання 4), перенесений на збірку Vite з шаблонізатором Pug та SCSS.

**Демо:** https://nutsuldima.github.io/landing-keepsake-vite/
**Репозиторій:** https://github.com/NutsulDima/landing-keepsake-vite

## Команди

| Команда           | Що робить                                                     |
| ----------------- | ------------------------------------------------------------- |
| `npm install`     | встановлює залежності й вмикає husky-хуки                     |
| `npm run dev`     | dev-сервер Vite з HMR                                         |
| `npm run build`   | production-збірка в `dist/`                                   |
| `npm run preview` | локальний перегляд зібраного `dist/`                          |
| `npm run images`  | з `images-src/` генерує AVIF/WebP/JPEG у `src/assets/images/` |
| `npm run lint`    | Stylelint для SCSS + перевірка форматування Prettier          |
| `npm run format`  | форматує весь проєкт Prettier                                 |

## Структура

```text
images-src/            оригінали зображень (джерело для npm run images)
scripts/images.mjs     генерація зображень через sharp
src/
  pages/index.pug      сторінка (extends layouts/main)
  layouts/main.pug     каркас: head, header, block content, footer
  components/          header, footer, sections/* (hero, works, cta, ...)
  mixins/              btn, icon, picture, work-card, social-list, section-title
  includes/            meta, fonts, sprite.svg
  data/                масиви даних (works, services, journal, navigation, ...)
  styles/              SCSS: abstracts / base / layout / components
  scripts/main.js      синхронізація aria-expanded для меню
  assets/images/       згенеровані AVIF/WebP/JPEG
```

## Pug

- Лейаут через `extends` + `block`, доповнення `append`/`prepend`, повторні шматки через `include`.
- Дані — масиви в `src/data/*.pug`, список робіт, меню, послуг, фільтрів тощо генерується через `each … in … index … else`.
- Міксини: `btn`, `icon`, `picture`, `work-card`, `social-list`, `section-title` (є міксини з `block` та `&attributes`).
- `if/else`, `unless`, `case/when`, інтерполяція, приховані коментарі `//-`.
- Фільтри-чіпи й радіокнопки фільтра будуються циклом по `categories`.

## SCSS

- Лише `@use` / `@forward`, один партіал на один BEM-блок у `styles/components/`.
- Токени (кольори, шрифти, тривалості, відступи) — мапи в `abstracts/_variables.scss`, які міксином `tokens` виводяться в CSS custom properties через `@each`.
- `mq($bp)` — mobile-first (`min-width`), брейкпоїнти з мапи через `sass:map`; `rem()` — через `math.div`.
- Інші міксини: `visually-hidden`, `flex-center`, `focus-ring($color, $offset)` (з параметрами за замовчуванням).
- BEM через `&__` і `&--`, вкладеність ≤ 3, без `id`, `!important` та ручних вендорних префіксів.
- Порядок підключення: `base` → `layout` → `components`.

## Інструменти

- **PostCSS + Autoprefixer** — префікси додаються автоматично за `.browserslistrc` (останні 2 версії Chrome, Firefox, Edge, Safari, iOS).
- **Prettier** (+ `@prettier/plugin-pug`), **Stylelint** (`stylelint-config-standard-scss`, BEM-патерн класів, `max-nesting-depth`).
- **husky + lint-staged** — перед комітом перевіряються й форматуються лише змінені файли.
- **sharp** — генерація зображень.

## Зображення

Для кожного джерела створюється AVIF, WebP та JPEG у двох ширинах; у розмітці — `<picture>` із `srcset` і `sizes`.

| Набір       | Ширини, px | Було (webp, 1 файл на зображення) | Стало (усі ширини, КБ): AVIF / WebP / JPEG |
| ----------- | ---------- | --------------------------------- | ------------------------------------------ |
| work-1…9    | 357, 714   | 55,8 КБ (9 файлів)                | 54,7 / 73,5 / 118,4                        |
| journal-1…4 | 150, 300   | 3,2 КБ (4 файли)                  | 5,7 / 4,5 / 9,5                            |
| **Разом**   |            | 59,0 КБ (13 файлів)               | 60,3 / 78,0 / 127,9 (78 файлів)            |

Сумарно файлів більше (кілька форматів і ширин), але браузер завантажує лише один: найсучасніший підтримуваний формат потрібної ширини.

Розмір CSS до/після збірки (`npm run build`, мінімізований esbuild + Autoprefixer):

| CSS                                | Розмір                             |
| ---------------------------------- | ---------------------------------- |
| `reset.css` + `style.css` (lab-07) | заповнити з порівняння             |
| `dist/assets/*.css` (цей проєкт)   | заповнити з виводу `npm run build` |

## Деплой

GitHub Actions (`.github/workflows/deploy.yml`) на кожен push у `main`: `npm ci` → `npm run lint` → `npm run build` → публікація `dist/` на GitHub Pages. У `vite.config.js` задано `base: '/landing-keepsake-vite/'`.
