# Published routes — работа с созданными маршрутами

Документ про **опубликованные** маршруты (`published: true`): списки клиента/админа, назначение курьера, публичная ссылка получателя.

Создание и правка черновика — в [`draft-routes.md`](./draft-routes.md).  
API курьера (списки, claim, прибытие) — в [`published-routes-courier.md`](./published-routes-courier.md).

Все эндпоинты требуют JWT, **кроме** публичной ссылки:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

Базовый путь: `/routes`.  
В списках и действиях ниже участвуют **только published**-маршруты (черновики в `GET /routes` / `GET /routes/all` не видны).

---

## Жизненный цикл

```
draft → POST .../publish → published route
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
         списки/GET     ADMIN назначает   COURIER claim
         customer/admin  курьера          (см. courier-doc)
              │               │
              │               └── публичная ссылка получателя
              │                   GET /routes/public/:token
              │
              └── POST .../unpublish → снова draft
                  (см. draft-routes.md)
```

Поле `courierId` на маршруте:

| Значение | Смысл |
| --- | --- |
| `null` | Свободен, курьер может `claim` |
| число | Назначен; admin может переназначить; другой курьер не может `claim` |

---

## Эндпоинты (обзор)

| Метод | Путь | Роль | Назначение |
| --- | --- | --- | --- |
| `GET` | `/routes/public/:token` | **публичный** | Трекинг посылки получателем (без JWT) |
| `GET` | `/routes/public/:token/location` | **публичный** | Live-позиция курьера (polling) |
| `GET` | `/routes` | CUSTOMER | Список своих published-маршрутов |
| `GET` | `/routes/:id` | CUSTOMER | Один свой маршрут |
| `GET` | `/routes/all` | ADMIN | Все published-маршруты |
| `GET` | `/routes/all/:id` | ADMIN | Любой маршрут по id |
| `GET` | `/routes/in-progress/count` | ADMIN | Кол-во маршрутов «в работе» |
| `GET` | `/routes/all/couriers/:courierId/in-progress` | ADMIN | В работе у конкретного курьера |
| `GET` | `/routes/all/customers/:customerId/incomplete` | ADMIN | Незавершённые у конкретного заказчика |
| `PATCH` | `/routes/:routeId/waypoints/:waypointId/arrival` | ADMIN | Вручную задать `actualArrivalTime` |
| `PATCH` | `/routes/:id/courier` | ADMIN | Назначить / переназначить курьера |

Курьерские эндпоинты (`/available`, `/in-progress`, `/completed`, `/courier/:id`, `claim`, `POST .../arrival`) — [`published-routes-courier.md`](./published-routes-courier.md).

---

## Публичная ссылка получателя

При `POST /routes/draft/:routeId/delivery` сервер генерирует `publicAccessToken` на DELIVERY-waypoint  
и возвращает его в ответе. После publish получатель открывает:

```http
GET /routes/public/:token
```

**Без JWT.** Черновики и несуществующие токены → **404**.

### Изоляция между получателями

На маршруте может быть несколько DELIVERY. Каждый токен открывает **только**:

- все `PICKUP` этого маршрута;
- **свой** `DELIVERY` (по токену).

Другие DELIVERY (и их товары/адреса/телефоны) **не отдаются**.

Пример: `PICKUP` + `DELIVERY A` + `DELIVERY B`

| Токен | Что видит |
| --- | --- |
| A | PICKUP, DELIVERY A |
| B | PICKUP, DELIVERY B |

### Ответ `200`

```ts
type PublicDeliveryTrackResponse = {
  routeId: number;
  estimatedTime: number; // секунды
  courier: { id: number; title: string | null } | null;
  pickups: PublicTrackWaypoint[]; // waypointType === PICKUP
  delivery: PublicTrackWaypoint; // только свой DELIVERY
};
```

В waypoints: адрес, координаты, окно прибытия, `actualArrivalTime`, deliveries/items, зоны.  
Поля `paymentComponents`, `customer`, `publicAccessToken` **не** отдаются.  
У PICKUP в `deliveries` остаются только посылки, связанные с **этим** DELIVERY (чужие items не утекают).

```json
{
  "routeId": 42,
  "estimatedTime": 2640,
  "courier": { "id": 3, "title": "Курьер Иван" },
  "pickups": [
    {
      "id": 100,
      "waypointType": "PICKUP",
      "address": "ул. Ленина 1",
      "latitude": 53.9,
      "longitude": 27.56,
      "arrivalStart": "...",
      "arrivalEnd": "...",
      "actualArrivalTime": null,
      "deliveries": [],
      "waypointToZones": []
    }
  ],
  "delivery": {
    "id": 101,
    "waypointType": "DELIVERY",
    "address": "пр. Победителей 50",
    "phone": "291112233",
    "latitude": 53.91,
    "longitude": 27.55,
    "arrivalStart": "...",
    "arrivalEnd": "...",
    "actualArrivalTime": null,
    "deliveries": [
      {
        "delivery": {
          "id": 7,
          "items": [{ "title": "Букет роз", "price": 8900, "quantity": 1 }]
        }
      }
    ],
    "waypointToZones": []
  }
}
```

| HTTP | Когда |
| --- | --- |
| 404 | Токен неизвестен / маршрут ещё draft / удалён |

### Live-позиция курьера (polling)

Отдельный лёгкий эндпоинт — чтобы не перезапрашивать весь маршрут каждые N секунд:

```http
GET /routes/public/:token/location
```

**Без JWT.** Та же проверка токена, что у `GET /routes/public/:token`.

**200**

```ts
type PublicCourierLocationResponse = {
  location: CourierLocationPoint | null;
};

type CourierLocationPoint = {
  courierId: number;
  latitude: number;
  longitude: number;
  heading: number;
  speed: number;
  sentAt: string; // ISO-8601
  receivedAt: string; // ISO-8601
};
```

```json
{
  "location": {
    "courierId": 3,
    "latitude": 53.9045,
    "longitude": 27.5615,
    "heading": 120,
    "speed": 4.2,
    "sentAt": "2026-09-29T15:00:00.000Z",
    "receivedAt": "2026-09-29T15:00:00.120Z"
  }
}
```

`location: null` — курьер не назначен **или** ещё не успел отправить GPS (страница трека при этом валидна).

| HTTP | Когда |
| --- | --- |
| 404 | Токен неизвестен / маршрут ещё draft / удалён |
| 200 | Успех (`location` может быть `null`) |

Рекомендуемый интервал polling: **3–5 с**. Источник позиций — in-memory store модуля [`courier-tracking`](./courier-tracking.md).

**Миграция:** колонка `waypoints.publicAccessToken` (unique, nullable). Применить локально: `npx prisma migrate deploy` (или `migrate dev`).

---

## Query-фильтры списков

Общий DTO `SearchRoutesQueryDto` для `GET /routes` и `GET /routes/all` (и курьерских списков).

| Параметр | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `page` | int ≥ 1 | `1` | Страница |
| `limit` | int ≥ 1 | `1000` | Размер страницы |
| `createdFrom` / `createdTo` | ISO date | — | Диапазон `Route.createdAt` (включительно, день целиком) |
| `deliveryArrivalStartFrom` / `To` | ISO date | — | Есть DELIVERY-waypoint с `arrivalStart` в диапазоне |
| `pickupArrivalStartFrom` / `To` | ISO date | — | Есть PICKUP-waypoint с `arrivalStart` в диапазоне |
| `courierShiftStartFrom` / `To` | ISO datetime | — | Завершённые маршруты в окне (см. ниже); **с точным временем** |
| `searchStr` | string | — | Зарезервирован в DTO; **пока не применяется** в фильтрации |

Если указаны оба конца диапазона, `from` не может быть позже `to` → **400**.  
Лишние query-ключи отклоняются (`.strict()`).

### `courierShiftStartFrom` / `courierShiftStartTo`

Единственный фильтр, который учитывает **время** (не обрезается до суток).  
Отбирает маршруты, завершённые в окне (момент последнего `actualArrivalTime`):

1. Все waypoints посещены (`actualArrivalTime != null`).
2. Хотя бы один `actualArrivalTime` ∈ `[from, to]` (открытые границы допустимы).
3. Ни один `actualArrivalTime` не позже `courierShiftStartTo` (если `to` задан).

Пример:

```http
GET /routes/completed?courierShiftStartFrom=2026-10-05T08:00:00.000Z&courierShiftStartTo=2026-10-05T20:00:00.000Z
Authorization: Bearer <courier_token>
```

Пример:

```http
GET /routes?page=1&limit=20&createdFrom=2026-09-01&createdTo=2026-09-30
Authorization: Bearer <customer_token>
```

Сортировка: `createdAt desc`.

---

## Списки и просмотр

### Клиент — свои маршруты

```http
GET /routes
GET /routes/:id
```

- Только маршруты текущего `customerId`.
- Только `published: true`.
- `GET /routes/:id` для чужого / несуществующего → Prisma `NotFound` (обычно **404**).

### Админ — все маршруты

```http
GET /routes/all
GET /routes/all/:id
```

- Все published-маршруты (с пагинацией/фильтрами).
- `GET /routes/all/:id` — любой id (в т.ч. теоретически неопубликованный, если знать id; списки всё равно фильтруют `published`).

### Админ — счётчик «в работе»

```http
GET /routes/in-progress/count
```

Published-маршруты с назначенным курьером и ≥1 waypoint без `actualArrivalTime`.

**200**

```json
{ "count": 12 }
```

### Админ — в работе у курьера

```http
GET /routes/all/couriers/:courierId/in-progress
```

`:courierId` — id модели **Courier** (не User).  
Published-маршруты этого курьера с ≥1 waypoint без `actualArrivalTime`.  
Те же query-фильтры, что у списков (`page`, `limit`, даты…).

**200** — `RouteResponse[]`

| HTTP | Когда |
| --- | --- |
| 404 | Курьер не найден |

### Админ — незавершённые у заказчика

```http
GET /routes/all/customers/:customerId/incomplete
```

`:customerId` — id модели **Customer** (не User).  
Published-маршруты заказчика с ≥1 waypoint без `actualArrivalTime` (в т.ч. ещё без курьера).  
Те же query-фильтры, что у списков.

**200** — `RouteResponse[]`

| HTTP | Когда |
| --- | --- |
| 404 | Заказчик не найден |

---

## Отметить прибытие (ADMIN)

Курьер отмечает прибытие через `POST` (время = now) — [`published-routes-courier.md`](./published-routes-courier.md#отметить-прибытие-на-waypoint).

Админ задаёт время вручную:

```http
PATCH /routes/:routeId/waypoints/:waypointId/arrival
```

**Body** (обязательно)

```json
{
  "actualArrivalTime": "2026-09-29T12:30:00.000Z"
}
```

Условия: published, waypoint на маршруте (назначение курьера не требуется).

**200** — полный `RouteResponse`.

| HTTP | Когда |
| --- | --- |
| 400 | Маршрут не опубликован / нет `actualArrivalTime` |
| 404 | Маршрут или waypoint не найден |

После заполнения `actualArrivalTime` у всех waypoints маршрут попадает в курьерский `GET /routes/completed`.

---

## Назначение курьера (ADMIN)

```http
PATCH /routes/:id/courier
```

**Body**

```json
{
  "courierId": 5
}
```

`courierId` — положительный int, id из модели `Courier` (не `userId`).

Поведение:

1. Маршрут должен существовать и быть **published**.
2. Курьер с таким id должен существовать.
3. `courierId` на маршруте **перезаписывается** (можно сменить курьера).

**200** — полный `RouteResponse` (включая `courier`).

| HTTP | Когда |
| --- | --- |
| 400 | Маршрут не опубликован |
| 404 | Маршрут не найден / курьер не найден |
| 403 | Нет роли ADMIN |

Список / детали курьеров для UI: `GET /users/couriers`, `GET /users/couriers/:userId` (ADMIN) — [`users.md`](./users.md).

Самозахват курьером (`POST /routes/:id/claim`) — [`published-routes-courier.md`](./published-routes-courier.md#самозахват-claim).

---

## Ответ `RouteResponse` (кратко)

Тот же shape, что после `publish` / `GET draft`:

```ts
type RouteResponse = {
  id: number;
  paymentAmount: number; // копейки
  paymentComponents: RoutePaymentComponents | null;
  estimatedTime: number; // секунды
  published: boolean;
  customerId: number;
  courierId: number | null;
  createdAt: string;
  updatedAt: string;
  waypoints: Array<{
    id: number;
    waypointType: 'PICKUP' | 'DELIVERY' | 'RETURN' | null;
    address: string;
    latitude: number;
    longitude: number;
    // … phone, entrance, arrivals, comment
    deliveries: Array<{
      delivery: {
        id: number;
        items: Array<{
          id: number;
          title: string;
          price: number;
          quantity: number;
          // …
        }>;
      };
    }>;
    waypointToZones: Array<{
      distance: number;
      path: unknown;
      zone: { id: number; name: string | null }; // "A" | "Outside"
    }>;
  }>;
  customer: unknown; // + legalData
  courier: unknown | null;
};
```

`paymentComponents` — `distance` (весь маршрут) + `windows[deliveryId]`. Подробнее в draft-доке.

---

## Типичные сценарии на фронте

### Админ: раздать заказ курьеру

```ts
const couriers = await api.get('/users/couriers');
const route = await api.patch(`/routes/${routeId}/courier`, {
  courierId: selectedCourier.id,
});
// route.courierId === selectedCourier.id
```

### Клиент: история заказов

```ts
const routes = await api.get('/routes', {
  params: { page: 1, limit: 20, createdFrom, createdTo },
});
```

Курьерские сценарии (claim, прибытие) — [`published-routes-courier.md`](./published-routes-courier.md#типичный-сценарий-на-фронте).

---

## Связь с draft

| Действие | API |
| --- | --- |
| Создать / править до публикации | `/routes/draft/...` |
| Опубликовать | `POST /routes/draft/:id/publish` |
| Вернуть в черновик | `POST /routes/draft/:id/unpublish` |
| Смотреть / назначать курьера (admin) | этот документ (`/routes/...`) |
| Списки / claim / прибытие (courier) | [`published-routes-courier.md`](./published-routes-courier.md) |

После `unpublish` маршрут пропадает из клиентских/админских списков published; `claim` / `assign` на него вернут **400** (нужен published). Unpublish доступен клиенту и админу только пока курьер не назначен.

Админ может править уже принятую или идущую доставку без unpublish: draft-мутации идут по published-маршруту, курьер продолжает видеть заказ. Сохранение вызывает `POST /routes/draft/:id/publish` и пересчитывает заморозку с кошелька заказчика. Завершённую доставку править нельзя.
