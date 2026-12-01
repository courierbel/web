# Публичный трек получателя

Публичные эндпоинты без JWT: snapshot маршрута и live-позиция курьера по `publicAccessToken` на DELIVERY-waypoint.

Код: `GET /routes/public/:token` и `GET /routes/public/:token/location` в [`routes.controller.ts`](../src/routes/routes.controller.ts).

Токен создаётся при `POST /routes/draft/:routeId/delivery` — см. [`draft-routes.md`](./draft-routes.md).  
Источник GPS — [`courier-tracking.md`](./courier-tracking.md).  
Остальные published-роуты — [`published-routes.md`](./published-routes.md).

---

## Обзор

| Метод | Путь | Auth | Назначение |
| --- | --- | --- | --- |
| `GET` | `/routes/public/:token` | **нет** | Snapshot: pickups + свой delivery |
| `GET` | `/routes/public/:token/location` | **нет** | Live-позиция курьера (polling) |

Черновики и неизвестные токены → **404**.

---

## Как появляется ссылка

1. Клиент добавляет DELIVERY в draft → сервер пишет `waypoints.publicAccessToken` (unique).
2. После `publish` получатель открывает URL с этим токеном.
3. Страница один раз грузит snapshot (`GET .../public/:token`), затем опрашивает `.../location` каждые **3–5 с**.

**Миграция:** колонка `waypoints.publicAccessToken` (unique, nullable).

---

## Изоляция между получателями

На маршруте может быть несколько DELIVERY. Каждый токен открывает **только**:

- все `PICKUP` этого маршрута;
- **свой** `DELIVERY` (по токену).

Другие DELIVERY (адреса, телефоны, товары) **не отдаются**.

Пример: `PICKUP` + `DELIVERY A` + `DELIVERY B`

| Токен | Что видит |
| --- | --- |
| A | PICKUP, DELIVERY A |
| B | PICKUP, DELIVERY B |

У PICKUP в `deliveries` остаются только посылки, связанные с **этим** DELIVERY.

---

## TypeScript

```ts
type PublicTrackWaypoint = {
  id: number;
  phone: string | null;
  address: string;
  latitude: number;
  longitude: number;
  entrance: string | null;
  floor: string | null;
  apartment: string | null;
  waypointType: 'PICKUP' | 'DELIVERY' | 'RETURN' | null;
  arrivalStart: string | null; // ISO-8601
  arrivalEnd: string | null;
  actualArrivalTime: string | null;
  comment: string | null;
  deliveries: Array<{
    delivery: {
      id: number;
      items: Array<{
        id: number;
        title: string;
        price: number; // копейки
        quantity: number;
        isPrepared: boolean;
        isReturned: boolean;
      }>;
    };
  }>;
  waypointToZones: Array<{
    distance: number;
    path: unknown;
    zone: { id: number; name: string | null };
  }>;
  // publicAccessToken в ответе нет
};

type PublicDeliveryTrackResponse = {
  routeId: number;
  estimatedTime: number; // секунды
  courier: { id: number; title: string | null } | null;
  pickups: PublicTrackWaypoint[];
  delivery: PublicTrackWaypoint;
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

type PublicCourierLocationResponse = {
  location: CourierLocationPoint | null;
};
```

Поля `paymentComponents`, `customer`, `publicAccessToken` **не** отдаются.

---

## `GET /routes/public/:token`

Snapshot маршрута для страницы трека.

```http
GET /routes/public/:token
```

**200** — `PublicDeliveryTrackResponse`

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
      "arrivalStart": "2026-10-20T10:00:00.000Z",
      "arrivalEnd": "2026-10-20T12:00:00.000Z",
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
    "arrivalStart": "2026-10-20T14:00:00.000Z",
    "arrivalEnd": "2026-10-20T16:00:00.000Z",
    "actualArrivalTime": null,
    "deliveries": [
      {
        "delivery": {
          "id": 7,
          "items": [{ "id": 1, "title": "Букет роз", "price": 8900, "quantity": 1, "isPrepared": false, "isReturned": false }]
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

---

## `GET /routes/public/:token/location`

Лёгкий polling live-позиции курьера — без повторной загрузки всего маршрута.

```http
GET /routes/public/:token/location
```

Та же проверка токена, что у snapshot.

**200** — `PublicCourierLocationResponse`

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

`location: null` — курьер не назначен, GPS ещё нет, позиция снята (`BREAK` / `OFFLINE`), **или** на маршруте ещё есть непосещённый `PICKUP` (заказ не забран — маркер курьера получателю не показываем). Страница трека при этом валидна (не 404).

| HTTP | Когда |
| --- | --- |
| 404 | Токен неизвестен / маршрут ещё draft / удалён |
| 200 | Успех (`location` может быть `null`) |

Рекомендуемый интервал: **3–5 с**.

---

## Типичный сценарий на фронте

```ts
const token = new URLSearchParams(location.search).get('token')!;

// 1. Snapshot маршрута
const track = await api.get(`/routes/public/${token}`);

// 2. Polling позиции
const poll = setInterval(async () => {
  const { location } = await api.get(`/routes/public/${token}/location`);
  // location === null → скрыть маркер / показать «ожидаем курьера»
}, 4000);
```
