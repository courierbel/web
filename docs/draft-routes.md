# Draft routes — интеграция на фронтенде

Пошаговое создание доставки через черновик (`published: false` → publish).  
`POST /routes/draft` доступен только роли **CUSTOMER**. Остальные draft-эндпоинты доступны **CUSTOMER** и **ADMIN**. Нужен JWT:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

Базовый путь: `/routes`.

Лишние поля в body отклоняются (Zod `.strict()`). Даты — ISO-8601 строки, сервер парсит через `z.coerce.date()`.

---

## Обзор флоу

```
1. POST   /routes/draft                                         → { id: routeId }
2. GET    /routes/draft/:routeId                                → RouteResponse (черновик)
3. POST   /routes/draft/:routeId/pickup                         → DraftMutationResult
   (ровно один PICKUP)
4. POST   /routes/draft/:routeId/delivery                       → DraftMutationResult
   (повторять для каждой точки доставки)
5. PATCH  /routes/draft/:routeId/waypoints/:id                  → правки полей вейпоинта
6. PATCH  /routes/draft/:routeId/waypoints/:id/items            → замена delivery.items
7. DELETE /routes/draft/:routeId/waypoints/:id                  → удаление PICKUP или DELIVERY
8. POST   /routes/draft/:routeId/undo-delivery                  → откат последнего DELIVERY
9. POST   /routes/draft/:routeId/publish                        → полный RouteResponse
10. POST  /routes/draft/:routeId/unpublish                      → вернуть в черновик (`published: false`)
```

Правила:

- Ровно один **PICKUP**; несколько **DELIVERY**.
- DELIVERY можно добавлять только если есть PICKUP.
- Геометрия и время считаются по цепочке: `PICKUP → DELIVERY₁ → … → DELIVERYₙ` (порядок = `id`).
- Окно доставки тарифицируется **на каждую DELIVERY**; outside/duration — **один раз на весь маршрут**.
- Дистанция и цена считаются **сразу** при добавлении/изменении координат/окна, а не на publish.
- Publish: есть PICKUP, ≥1 DELIVERY, заполнен `paymentComponents.distance`, есть `windows` на каждую DELIVERY.
- Списки `GET /routes/incomplete` / `complete` / `GET /routes/all` — только **опубликованные**. Черновик читать через `GET /routes/draft/:routeId`.
- Клиент правит только свой unpublished-маршрут без курьера.
- Админ может править любой маршрут: waiting через unpublish, `accepted` / `in_transit` без unpublish, пока есть хотя бы одна точка без `actualArrivalTime`.
- Админ не создаёт новый черновик. Заморозка оплаты при publish/сохранении списывается с кошелька заказчика маршрута.
- Точку с `actualArrivalTime` удалять нельзя.

---

## TypeScript-типы (скопировать на фронт)

```ts
/** Товар в посылке. Цены — в копейках (1 BYN = 100). */
export type DraftDeliveryItem = {
  title: string;
  price: number; // int ≥ 0, копейки
  quantity?: number; // int ≥ 1, по умолчанию 1
  isPrepared?: boolean;
  isReturned?: boolean;
};

/** Общие поля вейпоинта. */
export type DraftWaypointFields = {
  address: string;
  phone: string; // длина 9–12
  latitude: number;
  longitude: number;
  entrance: string;
  floor?: string;
  apartment?: string;
  comment?: string;
  /** ISO-8601, напр. "2026-09-18T14:00:00.000Z" */
  arrivalStart?: string;
  arrivalEnd?: string;
};

export type CreateDraftPickupBody = DraftWaypointFields;

export type CreateDraftDeliveryBody = DraftWaypointFields & {
  delivery: {
    items: DraftDeliveryItem[]; // min 1
  };
};

/** PATCH: хотя бы одно поле обязательно. */
export type UpdateDraftWaypointBody = Partial<DraftWaypointFields>;

export type RoutePaymentWindowComponent = {
  deliveryWaypointId: number;
  /** Цена окна доставки, копейки */
  windowPrice: number;
  /** Длина окна в минутах; null если окно не задано */
  windowMinutes: number | null;
};

export type RoutePaymentDistanceComponent = {
  /** +5 BYN за выезд в Outside (один раз на маршрут), копейки */
  outsideExitFee: number;
  outsideKm: number;
  /** 1 BYN × outsideKm, копейки */
  outsideKmPrice: number;
  outsideMeters: number;
  /** Суммарное время цепочки, секунды */
  duration: number;
};

export type RoutePaymentComponents = {
  totalPrice: number;
  distance: RoutePaymentDistanceComponent;
  /** Ключ: String(deliveryWaypointId) */
  windows: Record<string, RoutePaymentWindowComponent>;
};

export type DraftIdResponse = {
  id: number;
};

export type DraftMutationResponse = {
  id: number;
  paymentAmount: number;
  estimatedTime: number; // секунды = distance.duration
  paymentComponents: RoutePaymentComponents;
  /** Только после POST .../delivery — токен публичной ссылки получателя */
  publicAccessToken?: string;
};

export type WaypointType = 'PICKUP' | 'DELIVERY' | 'RETURN';

/** Упрощённая форма ответа publish / GET (поля маршрута + вложенности). */
export type RouteResponse = {
  id: number;
  paymentAmount: number;
  paymentComponents: RoutePaymentComponents | null;
  estimatedTime: number;
  published: boolean;
  customerId: number;
  courierId: number | null;
  createdAt: string;
  updatedAt: string;
  waypoints: Array<{
    id: number;
    phone: string | null;
    address: string;
    latitude: number;
    longitude: number;
    entrance: string;
    floor: string | null;
    apartment: string | null;
    waypointType: WaypointType | null;
    arrivalStart: string | null;
    arrivalEnd: string | null;
    actualArrivalTime: string | null;
    comment: string | null;
    routeId: number;
    deliveries: Array<{
      id: number;
      deliveryId: number;
      waypointId: number;
      delivery: {
        id: number;
        items: Array<{
          id: number;
          title: string;
          price: number;
          quantity: number;
          isPrepared: boolean | null;
          isReturned: boolean | null;
          deliveryId: number;
        }>;
      };
    }>;
    waypointToZones: Array<{
      id: number;
      waypointId: number;
      zoneId: number;
      distance: number;
      path: unknown;
      zone: { id: number; name: string | null };
    }>;
  }>;
  customer: unknown;
  courier: unknown | null;
};
```

Хелпер ключа окна:

```ts
export function paymentWindowKey(deliveryWaypointId: number): string {
  return String(deliveryWaypointId);
}
```

---

## Шаг 1 — Создать пустой черновик

```http
POST /routes/draft
```

Body: нет.

**200**

```json
{ "id": 42 }
```

Сохраните `routeId` в стейте визарда.  
На этом этапе `paymentComponents = { totalPrice: 0, distance: {…нули}, windows: {} }`.

| HTTP | Когда |
| --- | --- |
| 403 | Нет профиля клиента у пользователя |

---

## Получить черновик

```http
GET /routes/draft/:routeId
```

Возвращает полный `RouteResponse` для **неопубликованного** маршрута владельца (waypoints, deliveries, items, zones, paymentComponents).

| HTTP | Когда |
| --- | --- |
| 404 | Нет черновика / чужой / уже опубликован (после publish — `GET /routes/:id`) |
| 403 | Нет профиля клиента |

---

## Шаг 2 — Добавить PICKUP

```http
POST /routes/draft/:routeId/pickup
```

Ровно **один** PICKUP на черновик. Повторный вызов → **400**.

**Body** (`CreateDraftPickupBody`)

```json
{
  "address": "ул. Независимости 1, Минск",
  "phone": "+375291112233",
  "latitude": 53.9045,
  "longitude": 27.5615,
  "entrance": "1",
  "floor": "3",
  "apartment": "12",
  "comment": "Код домофона 1234",
  "arrivalStart": "2026-09-18T10:00:00.000Z",
  "arrivalEnd": "2026-09-18T12:00:00.000Z"
}
```

Обязательные: `address`, `latitude`, `longitude`.  
Опциональные: `phone`, `entrance`, `floor`, `apartment`, `comment`, `arrivalStart`, `arrivalEnd`.

**200** — `DraftMutationResult` (`id` = новый pickup).

| HTTP | Сообщение / когда |
| --- | --- |
| 404 | Черновик не найден / чужой |
| 409 | Маршрут уже опубликован |
| 403 | Нет профиля клиента |
| 400 | Уже есть PICKUP / ошибка валидации Zod |

---

## Шаг 3 — Добавить DELIVERY (+ посылка)

Можно вызывать несколько раз — по одной точке доставки.

```http
POST /routes/draft/:routeId/delivery
```

**Body** (`CreateDraftDeliveryBody`)

```json
{
  "address": "пр. Победителей 50, Минск",
  "phone": "291112233",
  "latitude": 53.91,
  "longitude": 27.55,
  "entrance": "2",
  "floor": "5",
  "apartment": "40",
  "comment": "Оставить у охраны",
  "arrivalStart": "2026-09-18T14:00:00.000Z",
  "arrivalEnd": "2026-09-18T16:00:00.000Z",
  "delivery": {
    "items": [
      {
        "title": "Букет роз",
        "price": 8900,
        "quantity": 1
      }
    ]
  }
}
```

`delivery.items` — минимум 1 элемент.  
`price` / суммы оплаты — **копейки**.

После успеха сервер:

1. Создаёт `Delivery` + items.
2. Создаёт waypoint `DELIVERY` с уникальным `publicAccessToken`.
3. Линкует посылку к DELIVERY и к единственному PICKUP.
4. Пересчитывает цепочку `PICKUP → … → DELIVERYₙ` (OSRM, зоны, duration).
5. Пишет `paymentComponents.distance` (весь маршрут) и `windows["{deliveryId}"]`.

**200** (`DraftMutationResponse` + `publicAccessToken`)

```json
{
  "id": 101,
  "paymentAmount": 2500,
  "estimatedTime": 1320,
  "publicAccessToken": "AbCdEf...base64url...",
  "paymentComponents": {
    "totalPrice": 2500,
    "distance": {
      "outsideExitFee": 500,
      "outsideKm": 0,
      "outsideKmPrice": 0,
      "outsideMeters": 0,
      "duration": 1320
    },
    "windows": {
      "101": {
        "deliveryWaypointId": 101,
        "windowPrice": 2000,
        "windowMinutes": 120
      }
    }
  }
}
```

`publicAccessToken` сохраните на UI — из него строится публичная ссылка получателя  
`GET /routes/public/:token` (см. [`public-delivery-track.md`](./public-delivery-track.md)).

На UI после каждого DELIVERY обновляйте отображаемую сумму из `paymentAmount` / `paymentComponents.totalPrice`.

| HTTP | Когда |
| --- | --- |
| 400 | Нет PICKUP / валидация |
| 404 | Черновик не найден |
| 409 | Уже опубликован |
| 404 | Зоны A/Outside не инициализированы (сервер) |

---

## Правка состава посылки (items)

```http
PATCH /routes/draft/:routeId/waypoints/:waypointId/items
```

Только для waypoint с типом **DELIVERY**. Полная **замена** списка items (не merge).

**Body**

```json
{
  "items": [
    { "title": "Букет роз", "price": 8900, "quantity": 2 },
    { "title": "Открытка", "price": 500, "quantity": 1 }
  ]
}
```

**200** — `DraftMutationResult` (цена маршрута не меняется — items на тариф не влияют).

| HTTP | Когда |
| --- | --- |
| 400 | Не DELIVERY / валидация |
| 404 | Черновик или вейпоинт не найден |
| 409 | Уже опубликован |

---

## Удаление вейпоинта

```http
DELETE /routes/draft/:routeId/waypoints/:waypointId
```

### DELIVERY

- Удаляет waypoint, связанный `Delivery` (+ items), линки на PICKUP.
- Удаляет `windows[deliveryId]` и пересчитывает цепочку оставшихся DELIVERY.
- Зоны waypoint удаляются.

### PICKUP

- Удаляет waypoint и линки.
- **Нельзя** удалить PICKUP, если на черновике ещё есть DELIVERY → **400**.

**200** — `DraftMutationResult` (`id` = удалённый waypointId).

---

## Undo последнего DELIVERY

```http
POST /routes/draft/:routeId/undo-delivery
```

Body: нет.

Удаляет **последний** по `id` DELIVERY-вейпоинт (то же, что `DELETE` для него).  
Удобно для кнопки «Назад» сразу после `POST .../delivery`.

| HTTP | Когда |
| --- | --- |
| 400 | Нет ни одного DELIVERY |
| 404 | Черновик не найден |
| 409 | Уже опубликован |

---

## Шаг 4 — Правка полей вейпоинта

```http
PATCH /routes/draft/:routeId/waypoints/:waypointId
```

**Body** — `Partial<DraftWaypointFields>`, минимум одно поле:

```json
{
  "latitude": 53.912,
  "longitude": 27.548
}
```

или только окно:

```json
{
  "arrivalStart": "2026-09-18T15:00:00.000Z",
  "arrivalEnd": "2026-09-18T16:00:00.000Z"
}
```

### Когда сервер что пересчитывает

| Тип | Изменили | Действие сервера |
| --- | --- | --- |
| **DELIVERY** | `latitude` / `longitude` | Полный пересчёт цепочки + зоны + `distance` + все `windows` |
| **DELIVERY** | `arrivalStart` / `arrivalEnd` | Только `windows[deliveryId]` |
| **DELIVERY** | адрес, phone, entrance, … | Только запись в БД |
| **PICKUP** | `latitude` / `longitude` | Полный пересчёт цепочки + зоны + `distance` |
| **PICKUP** | окно / прочие поля | Без пересчёта дистанции |

Если в одном PATCH и координаты, и окно — приоритет у координат (полный пересчёт).

**200** — тот же `DraftMutationResponse` (`id` = `waypointId`).

| HTTP | Когда |
| --- | --- |
| 400 | Пустой body |
| 404 | Черновик или вейпоинт не найден |
| 409 | Уже опубликован |

---

## Шаг 5 — Публикация

```http
POST /routes/draft/:routeId/publish
```

Body: нет.

Условия успеха:

- ровно 1 PICKUP;
- есть ≥ 1 DELIVERY;
- `paymentComponents.distance.duration > 0`;
- для **каждой** DELIVERY есть запись в `paymentComponents.windows["{deliveryId}"]`.

**200** — полный `RouteResponse` с `published: true`, waypoints, deliveries, `waypointToZones`, customer, courier.

После publish маршрут появляется в `GET /routes/incomplete` (пока не все waypoints закрыты).  
Повторный publish клиентом / правки draft-эндпоинтами клиентом → **409**.  
Админ может вызвать publish на уже опубликованном маршруте с курьером: маршрут остаётся published, пересчитывается только заморозка оплаты заказчика.

| HTTP | Когда |
| --- | --- |
| 400 | Нет PICKUP/DELIVERY, нет рассчитанных distance/windows или недостаточно средств у заказчика |
| 404 | Черновик не найден |
| 409 | Уже опубликован (клиент или waiting без unpublish) / доставка уже завершена |

---

## Unpublish — вернуть в черновик

```http
POST /routes/draft/:routeId/unpublish
```

Body: нет.

Ставит `published: false`. Маршрут пропадает из клиентских published-списков, снова доступен через draft-эндпоинты и `GET /routes/draft/:routeId`.

**200** — `RouteResponse` с `published: false`.

| HTTP | Когда |
| --- | --- |
| 404 | Маршрут не найден / чужой |
| 409 | Ещё не опубликован / уже назначен курьер |

---

## Ценообразование (для UI)

Все суммы в **копейках**.

### Окно DELIVERY (`arrivalEnd - arrivalStart`)

| Окно | Цена |
| --- | --- |
| ≥ 3 часа | 15 BYN (1500) |
| 2:00 – 2:59 | 20 BYN (2000) |
| 1:00 – 1:59 | 25 BYN (2500) |
| ≤ 59 мин или окно не задано | 30 BYN (3000) |

### Outside (вся цепочка маршрута выходит из зоны A)

- +5 BYN (`outsideExitFee`) за факт выезда — **один раз на маршрут**;
- +1 BYN за каждый `ceil(outsideMeters / 1000)` км по сумме цепочки.

`paymentComponents.totalPrice` = `distance.outsideExitFee + distance.outsideKmPrice + sum(windows.windowPrice)`.

---

## Рекомендуемый стейт на фронте

```ts
type DraftWizardState = {
  routeId: number | null;
  pickupWaypointId: number | null;
  deliveryWaypointIds: number[];
  paymentAmount: number;
  estimatedTime: number;
  paymentComponents: RoutePaymentComponents;
};
```

Пример последовательности:

```ts
const { id: routeId } = await api.post('/routes/draft');

const draft = await api.get(`/routes/draft/${routeId}`);

const pickup = await api.post(`/routes/draft/${routeId}/pickup`, pickupBody);

const delivery = await api.post(
  `/routes/draft/${routeId}/delivery`,
  deliveryBody,
);

await api.patch(
  `/routes/draft/${routeId}/waypoints/${delivery.id}/items`,
  { items: [...] },
);

await api.post(`/routes/draft/${routeId}/undo-delivery`); // откат последнего DELIVERY

await api.delete(`/routes/draft/${routeId}/waypoints/${delivery.id}`);

const publishedRoute = await api.post(`/routes/draft/${routeId}/publish`);
```

Показывать окно и дистанцию:

```ts
const window = paymentComponents.windows[paymentWindowKey(deliveryWaypointId)];
const distance = paymentComponents.distance;
```

---

## Ошибки валидации (400 Zod)

При невалидном body Nest/nestjs-zod вернёт стандартный validation error (не доменный). Типичные причины:

- `phone` короче 9 или длиннее 12 символов;
- пустые `address` / `entrance` / `title`;
- `delivery.items` пустой массив;
- PATCH с `{}`;
- лишние ключи в JSON (`.strict()`).

---

## UX: «Назад» / «Удалить посылку»

После появления серверных операций удаления и правки items визард может работать server-first.

| Действие UI | API |
| --- | --- |
| **Удалить точку / посылку** | `DELETE /routes/draft/:routeId/waypoints/:waypointId` |
| **Назад сразу после добавления DELIVERY** | `POST /routes/draft/:routeId/undo-delivery` |
| **Править items** | `PATCH .../waypoints/:id/items` |
| **Править адрес / координаты / окно** | `PATCH .../waypoints/:id` |
| **Восстановить экран после reload** | `GET /routes/draft/:routeId` |

Local-first по-прежнему полезен, чтобы не плодить черновые POST до Confirm, но больше не обязателен для «Удалить» / «пересобрать состав».

Ограничения:

- Нельзя удалить последний PICKUP, пока есть DELIVERY.
- `undo-delivery` снимает только последний DELIVERY по id, не произвольный (для произвольного — `DELETE`).

Создание маршрута только через draft-флоу (`POST /routes/draft` → … → `publish`).

После публикации — админ: [`published-routes.md`](./published-routes.md); клиент: [`published-routes-customer.md`](./published-routes-customer.md); курьер (claim, прибытие): [`published-routes-courier.md`](./published-routes-courier.md).
