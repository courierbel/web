# Courier tracking — геолокация курьеров

Модуль `CourierTrackingModule`: приём позиции курьера по HTTP и отдача last-known через polling.

**Статус:** MVP. Live-store — **in-memory** (`Map` по `courierId`). При рестарте сервера позиции теряются.

Связанный модуль смены/онлайна (heartbeat, shiftStatus) — `courier-presence` (отдельно).  
Публичный трек получателя — [`published-routes.md`](./published-routes.md) (`GET /routes/public/:token/location`).

---

## Поток

```
COURIER                         ADMIN / dispatcher
   │                                    │
   │  POST /me/location                 │  GET /locations (poll ~3–5 с)
   ▼                                    ▼
         ┌──────────────────────────┐
         │  CourierTrackingService  │  in-memory Map
         └──────────────────────────┘
```

Курьер пишет позицию; админ и публичная страница **опрашивают** HTTP (без WebSocket).

---

## TypeScript

```ts
export type ReportLocationBody = {
  latitude: number; // -90…90
  longitude: number; // -180…180
  heading: number; // 0…360
  speed: number; // ≥ 0, м/с
  sentAt: string; // ISO-8601
};

export type CourierLocationPoint = {
  courierId: number;
  latitude: number;
  longitude: number;
  heading: number;
  speed: number;
  sentAt: string; // ISO-8601
  receivedAt: string; // ISO-8601 — момент приёма на сервере
};
```

---

## HTTP

Все эндпоинты под `/courier-tracking` требуют JWT:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

| Метод | Путь | Роль | Назначение |
| --- | --- | --- | --- |
| `POST` | `/courier-tracking/me/location` | COURIER | Отправить текущую позицию |
| `GET` | `/courier-tracking/locations` | ADMIN | Снимок позиций (polling) |
| `GET` | `/courier-tracking/couriers/:courierId` | ADMIN | Последняя позиция одного курьера |

### `POST /courier-tracking/me/location`

**Body**

```json
{
  "latitude": 53.9045,
  "longitude": 27.5615,
  "heading": 120,
  "speed": 4.2,
  "sentAt": "2026-09-29T15:00:00.000Z"
}
```

| Поле | Тип | Обязательно | Описание |
| --- | --- | --- | --- |
| `latitude` | number | да | -90…90 |
| `longitude` | number | да | -180…180 |
| `heading` | number | да | Курс, градусы 0–360 |
| `speed` | number | да | Скорость, м/с (≥ 0) |
| `sentAt` | string (ISO-8601) | да | Когда курьер отправил позицию с устройства |

**204** — пустое тело. Позиция пишется в live-store и в лог (`receivedAt` — серверное время приёма).

| HTTP | Когда |
| --- | --- |
| 400 | Валидация (strict Zod) |
| 403 | Нет профиля курьера |
| 204 | Успех |

### `GET /courier-tracking/locations`

Query (опционально):

| Параметр | Формат | Описание |
| --- | --- | --- |
| `courierIds` | `1,2,3` | Фильтр; без параметра — все известные позиции |

```http
GET /courier-tracking/locations?courierIds=3,7
Authorization: Bearer <admin_token>
```

**200** — `CourierLocationPoint[]` (id без позиции в store просто пропускаются).

Рекомендуемый интервал polling на карте диспетчера: **3–5 с**.

### `GET /courier-tracking/couriers/:courierId`

**200** — `CourierLocationPoint`.

| HTTP | Когда |
| --- | --- |
| 404 | Позиции ещё нет в store |

---

## Ошибки (домен → HTTP)

| Domain error | HTTP |
| --- | --- |
| `CourierTrackingProfileRequiredError` | 403 |
| `CourierLocationNotFoundError` | 404 |

---

Код: `src/courier-tracking/`.
