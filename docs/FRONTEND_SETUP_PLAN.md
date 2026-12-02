# План настройки frontend monorepo

## Назначение

Документ предназначен для передачи агенту разработки. Он описывает настройку frontend monorepo и первичную настройку frontend-приложения для проекта «Трекер калорий».

Backend уже существует в отдельном репозитории. В этот репозиторий backend-код, FastAPI, Python-зависимости, миграции и модели базы данных не добавляются.

## Источники требований

- [Требования проекта](./user-docs/Трекер%20калорий.md)
- [Frontend-архитектура](./user-docs/Трекер%20калорий%20Архитектура%20Frontend%20.md)
- [Инструменты разработки и observability](./user-docs/Трекер%20калорий%20Инструменты%20разработки%20и%20Observability%20.md)
- [OpenAPI-контракт](../openapi.json)

---

## 1. Границы задачи

Необходимо создать frontend-only monorepo:

1. Backend остаётся в отдельном репозитории.
2. Все frontend-приложения используют один backend API.
3. [openapi.json](../openapi.json) является контрактом интеграции.
4. Host отвечает за оболочку приложения, authentication context, навигацию и подключение remote-приложений.
5. Бизнес-логика дневника, каталога и профиля остаётся в соответствующих remote-приложениях.
6. Backend-инструменты из документа observability не переносятся в этот репозиторий.

Перед началом работ агент должен проверить Git root, существующие конфигурации, доступные версии Node.js и pnpm, а также не потерять имеющиеся документы.

---

## 2. Целевая структура

```text
apps/
  host/
  diary/
  catalog/
  profile/

packages/
  api-client/
  contracts/
  ui/
  utilities/
  config-eslint/
  config-typescript/
  config-prettier/

docs/
  architecture/
  development/
  user-docs/

openapi.json
package.json
pnpm-workspace.yaml
turbo.json
tsconfig.json
.editorconfig
.gitignore
.prettierrc
```

### Приложения

#### Host — `apps/host`, порт 3000

Отвечает за:

- общий layout и navigation;
- маршрутизацию верхнего уровня;
- authentication context;
- глобальные providers;
- подключение remote;
- loading/error fallback для remote;
- общие error boundaries.

Host не должен содержать расчёты КБЖУ, формы продуктов, блюда, дневник или профильную бизнес-логику.

#### Diary Remote — `apps/diary`, порт 3001

Отвечает за выбор даты, дневник за день, приёмы пищи, diary entries, статистику и отображение КБЖУ.

#### Catalog Remote — `apps/catalog`, порт 3002

Отвечает за продукты, блюда, ингредиенты, поиск, pagination и операции создания/редактирования/удаления.

#### Profile Remote — `apps/profile`, порт 3003

Отвечает за профиль пользователя, цели питания, настройки, avatar URL и timezone.

### Shared packages

- `api-client` — общий HTTP-клиент, credentials, refresh flow, обработка 401/422/204, API errors и timeout.
- `contracts` — типы, сгенерированные из OpenAPI.
- `ui` — Mantine-компоненты и общие UI primitives.
- `utilities` — форматирование дат/чисел, decimal values, nutrition values и query parameters.
- `config-*` — общие конфигурации ESLint, TypeScript и Prettier.

Сгенерированные контракты нельзя редактировать вручную.

---

## 3. Технологический стек

Использовать:

- React 19;
- TypeScript;
- Vite;
- `@module-federation/vite`;
- React Router;
- TanStack Query для server state;
- Zustand для client state;
- Mantine;
- CSS Modules;
- React Hook Form;
- Zod;
- Lucide React;
- date-fns;
- pnpm Workspaces;
- Turborepo;
- ESLint, Prettier, Husky, lint-staged и Commitlint.

---

## 4. Bootstrap monorepo

Порядок действий:

1. Зафиксировать Node.js LTS и версию pnpm через `packageManager`.
2. Создать `pnpm-workspace.yaml`, корневой `package.json` и `turbo.json`.
3. Создать базовый TypeScript config.
4. Создать Host, три remote-приложения и shared packages.
5. Создать единый lockfile.
6. Добавить `.editorconfig`, `.gitignore`, `.prettierrc` и README.

На верхнем уровне должны быть команды:

```text
dev
build
typecheck
lint
format
test
clean
```

Должны поддерживаться запуск всех приложений и запуск отдельного приложения.

---

## 5. TypeScript и Vite

Для каждого приложения настроить:

- строгий TypeScript mode;
- `moduleResolution: "bundler"`;
- согласованные aliases в TypeScript и Vite;
- отсутствие неявных `any`;
- отдельные configs для приложения и Vite/Node;
- общий базовый config для workspace.

TypeScript используется для проверки типов, Vite — для production bundle.

---

## 6. Module Federation

Использовать `@module-federation/vite`.

Host должен подключать стабильные публичные entrypoints:

```text
diary/DiaryApp
catalog/CatalogApp
profile/ProfileApp
```

Remote экспортирует только публичный корневой компонент или route entrypoint. Внутренние FSD-модули remote не импортируются Host напрямую.

Нужно согласовать shared dependencies для React, React DOM, React Router, Mantine и других фундаментальных библиотек. Определить singleton-политику и совместимые версии, чтобы не возникали несколько экземпляров React или конфликтующие providers.

Реализовать:

- loading fallback;
- error fallback;
- обработку недоступности remote;
- корректный порядок запуска Host и remote.

---

## 7. Feature-Sliced Design

В каждом приложении использовать:

```text
src/
  app/
  pages/
  widgets/
  features/
  entities/
  shared/
```

- `app` — providers, router, theme, bootstrap и error boundaries;
- `pages` — страницы маршрутов;
- `widgets` — составные блоки;
- `features` — действия пользователя;
- `entities` — доменные сущности;
- `shared` — общие UI, API hooks, utilities и конфигурация.

Бизнес-логику нельзя переносить в `shared` только ради удобства импорта.

---

## 8. API-контракт

OpenAPI содержит группы:

- authentication: register, login, refresh, logout, logout-all и current user;
- profile: получение/изменение профиля и цели питания;
- diary: дни, приёмы пищи и записи;
- catalog: продукты, блюда и ингредиенты;
- health: `/health/live` и `/health/ready`.

Агент должен:

1. Проверить полноту OpenAPI.
2. Выбрать генератор TypeScript-контрактов.
3. Добавить команду генерации.
4. Зафиксировать generated output.
5. Добавить CI-проверку актуальности generated файлов.
6. Не дублировать API-типы вручную в remote.

Многие числовые поля backend возвращает как строки: КБЖУ, вес, рост, цели, quantity и total weight. Сохранять контрактный вид на границе API, преобразовывать значения только для вычислений/отображения и не терять точность.

Учитывать:

- nullable `food_id` и `recipe_id`;
- diary entry может ссылаться только на продукт или только на блюдо;
- `quantity_grams > 0`;
- FastAPI validation error имеет формат `422`;
- delete endpoints могут возвращать `204`.

---

## 9. Server state и client state

TanStack Query использовать для данных backend:

- централизовать query keys;
- использовать общий `QueryClient`;
- инвалидировать связанные queries после mutations;
- размещать hooks рядом с entity или feature;
- не хранить серверные списки в Zustand.

Минимальные query keys:

```text
auth.me
profile.me
diary.day(date)
diary.meals(dayId)
diary.entries(mealId)
catalog.foods(params)
catalog.recipes(params)
catalog.recipe(recipeId)
```

Zustand использовать только для client state: UI-настройки, модальные окна, временные drafts, navigation state и фильтры, если они не являются URL state.

Выбранную дату дневника хранить в URL state или в одном согласованном store.

---

## 10. Authentication boundary

Аутентификация реализуется на уровне Host:

1. Auth provider.
2. Загрузка текущего пользователя через `/api/v1/auth/me`.
3. Login и register pages.
4. Protected routes.
5. Logout.
6. Refresh flow.
7. Состояния loading, authenticated, unauthenticated и auth error.
8. Redirect после login/logout.
9. Обработка просроченного access token.

До реализации нужно уточнить у backend-команды:

- где хранится refresh token;
- используются ли cookies;
- требуется ли `credentials: include`;
- разрешённые CORS origins;
- формат refresh response;
- сигнал недействительной сессии.

Нельзя выводить эти правила только из названий endpoint’ов.

---

## 11. Маршрутизация

В Host предусмотреть:

```text
/login
/register
/app/diary
/app/catalog
/app/catalog/foods
/app/catalog/recipes
/app/profile
/app/settings
```

Remote управляет только внутренними маршрутами своей области.

Нужно предусмотреть route guards, 404, deep links, перезагрузку вложенных маршрутов, remote fallback, backend errors и mobile navigation.

---

## 12. UI foundation

Использовать Mantine, CSS Modules, React Hook Form, Zod, Lucide React и date-fns.

Зафиксировать palette, typography, spacing, radius, breakpoints, focus/disabled/error states и mobile/desktop layout.

Создать базовые компоненты:

- AppShell;
- Header;
- Navigation;
- PageContainer;
- FormField;
- NutritionCard;
- EmptyState;
- ErrorState;
- LoadingState;
- ConfirmDialog;
- DatePicker;
- EntityCard;
- EntityList.

Zod и React Hook Form используются для frontend-валидации, но не заменяют обработку backend-ошибок 422.

---

## 13. Порядок реализации вертикального среза

### Этап 1 — Shell

- login;
- register;
- protected app shell;
- navigation;
- remote loading;
- общий error boundary.

### Этап 2 — Diary read-only

- выбор даты;
- загрузка дня;
- дневное КБЖУ;
- цели и remaining;
- список приёмов пищи;
- записи дневника.

### Этап 3 — Catalog read-only

- список продуктов;
- список блюд;
- карточка блюда;
- ingredients;
- pagination.

### Этап 4 — Profile

- профиль;
- цели питания;
- базовое редактирование.

### Этап 5 — Mutations

- создание продукта;
- создание блюда;
- создание приёма пищи;
- добавление diary entry;
- редактирование;
- удаление;
- изменение порядка приёмов пищи.

---

## 14. Environment configuration

Добавить `.env.example` с переменными:

```text
VITE_API_URL
VITE_HOST_URL
VITE_DIARY_REMOTE_URL
VITE_CATALOG_REMOTE_URL
VITE_PROFILE_REMOTE_URL
VITE_SENTRY_DSN
VITE_APP_ENV
```

Предусмотреть development, staging и production режимы, проверку обязательных переменных и запрет коммита реальных секретов.

---

## 15. Code quality и Git workflow

Добавить ESLint, Prettier, общий TypeScript config, EditorConfig, lint-staged, Husky и Commitlint.

Проверки перед commit:

- Prettier;
- ESLint;
- TypeScript typecheck;
- unit tests, если они добавлены.

Допустимые commit-типы:

```text
feat
fix
refactor
docs
test
build
ci
chore
```

---

## 16. Observability

На frontend первой итерации подключить:

- Sentry;
- environment;
- release/version;
- route context;
- API breadcrumbs;
- ошибки загрузки remote;
- React error boundaries;
- необработанные promise rejection.

Health endpoints backend — `/health/live` и `/health/ready`. `structlog`, database health checks и другие backend-инструменты остаются в отдельном backend-репозитории.

---

## 17. CI/CD

Минимальный CI должен выполнять:

1. Установку зависимостей через lockfile.
2. Проверку форматирования.
3. ESLint.
4. TypeScript typecheck.
5. Генерацию или проверку API-контрактов.
6. Unit tests.
7. Сборку всех приложений.
8. Проверку shared dependency versions.
9. Проверку Module Federation entrypoints.

Желательно также проверить production runtime-конфигурацию и fallback при недоступном remote.

---

## 18. Критерии готовности

Первичная настройка завершена, если:

- monorepo устанавливается одной командой;
- четыре приложения запускаются на заданных портах;
- Host подключает Diary, Catalog и Profile;
- remote имеют loading/error fallback;
- TypeScript, ESLint и Prettier проходят;
- API-контракты генерируются из OpenAPI;
- Auth context подключён в Host;
- TanStack Query настроен;
- Zustand используется только для client state;
- общие UI-компоненты вынесены в shared package;
- маршруты разделены между Host и remote;
- есть `.env.example` и README;
- CI собирает workspace;
- backend-код отсутствует в репозитории.

---

## 19. Итоговый порядок задач агенту

1. Провести аудит репозитория и окружения.
2. Зафиксировать frontend-only границы.
3. Создать pnpm workspace.
4. Подключить Turborepo.
5. Создать Host и три remote.
6. Настроить TypeScript и Vite.
7. Настроить Module Federation.
8. Создать shared packages.
9. Настроить ESLint, Prettier, Husky и Commitlint.
10. Настроить генерацию API-контрактов из OpenAPI.
11. Создать API client.
12. Создать общие providers.
13. Настроить authentication boundary.
14. Настроить маршрутизацию.
15. Подключить Mantine и базовые UI-компоненты.
16. Реализовать read-only вертикальный срез Diary.
17. Подключить Catalog и Profile.
18. Добавить Sentry и error boundaries.
19. Добавить CI.
20. Проверить документацию и критерии готовности.

После каждого этапа агент должен запускать соответствующие проверки и фиксировать результат в отчёте.
