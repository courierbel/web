# Users — профили и списки

Модуль `UsersModule`: текущий пользователь, списки и детали курьеров/клиентов для админки.

Базовый путь: `/users`.  
Auth / JWT — в [`authorization.md`](./authorization.md).  
Presence курьера — [`courier-presence-admin.md`](./courier-presence-admin.md) / [`courier-presence-courier.md`](./courier-presence-courier.md).

Все запросы требуют JWT:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

---

## Эндпоинты (обзор)

| Метод | Путь | Роль | Назначение |
| --- | --- | --- | --- |
| `GET` | `/users/me` | любой авторизованный | Текущий пользователь из JWT |
| `GET` | `/users/couriers` | ADMIN | Список курьеров (пагинация) |
| `GET` | `/users/couriers/:userId` | ADMIN | Детали курьера по **User.id** |
| `GET` | `/users/customers` | ADMIN | Список клиентов (пагинация) |
| `GET` | `/users/customers/:userId` | ADMIN | Детали клиента по **User.id** |

`:userId` — id записи **User**, не `Courier.id` / `Customer.id`.

---

## TypeScript (для фронта)

Даты в JSON — ISO-8601 строки.

```ts
type Role = 'GUEST' | 'CUSTOMER' | 'COURIER' | 'MODERATOR' | 'ADMIN';

type CourierShiftStatus = 'OFFLINE' | 'ONLINE' | 'BREAK';
type CourierViehicleType = 'CAR' | 'BIKE' | 'FOOT';

type PublicCourierPresence = {
  id: number;
  shiftStatus: CourierShiftStatus;
  vehicleType: CourierViehicleType;
  lastSeenAt: string | null;
};

type PublicCourierShift = {
  id: number;
  startAt: string;
  /** null — смена ещё открыта */
  endAt: string | null;
};

type PublicCourier = {
  id: number; // Courier.id
  title: string | null;
  courierPresence: PublicCourierPresence | null;
  /** Последняя смена по startAt */
  lastShift: PublicCourierShift | null;
  /** Published-маршруты в работе (≥1 waypoint без actualArrivalTime) */
  inProgressRouteIds: number[];
};

type CustomerSenderData = {
  id: number;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  entrance: string | null;
  floor: string | null;
  flat: string | null;
};

type CustomerLegalData = {
  id: number;
  organizationName: string | null;
  unp: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  postcode: string | null;
  responsiblePerson: string | null;
  basedOn: string | null;
  currentAccount: string | null;
  bankName: string | null;
  bankBin: string | null;
  bankAddress: string | null;
  bankPostcode: string | null;
};

type PublicCustomer = {
  id: number; // Customer.id
  title: string | null;
  senderData: CustomerSenderData | null;
  legalData: CustomerLegalData | null;
};

type PublicUser = {
  id: number; // User.id
  phone: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
  courier?: PublicCourier | null;
  customer?: PublicCustomer | null;
};

type PaginatedUsers = {
  items: PublicUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
```

Для курьера в ответе обычно есть `courier`, `customer` отсутствует (и наоборот для клиента).  
У `GET /users/me` поле профиля зависит от роли текущего пользователя.

---

## Query списков

Общий DTO `ListUsersQueryDto` для `GET /users/couriers` и `GET /users/customers`:

| Параметр | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `page` | int ≥ 1 | `1` | Страница |
| `limit` | int ≥ 1 | `50` | Размер страницы |

Лишние query-ключи отклоняются (`.strict()`).

---

## `GET /users/me`

Текущий пользователь (уже загружен auth-pipeline). Роль любая с валидным JWT.

```http
GET /users/me
Authorization: Bearer <access_token>
```

**200** — `PublicUser`

---

## `GET /users/couriers`

```http
GET /users/couriers?page=1&limit=50
Authorization: Bearer <admin_token>
```

Только `role === COURIER`, сортировка `id asc`.

**200** — `PaginatedUsers`  
В каждом `item.courier` — presence, `lastShift`, `inProgressRouteIds`.

---

## `GET /users/couriers/:userId`

```http
GET /users/couriers/12
Authorization: Bearer <admin_token>
```

Полный `PublicUser` с `role: COURIER`.  
Нет пользователя / не курьер → **404**.

**200** — `PublicUser`

```json
{
  "id": 12,
  "phone": "+375291112233",
  "role": "COURIER",
  "createdAt": "2026-10-01T10:00:00.000Z",
  "updatedAt": "2026-10-20T12:00:00.000Z",
  "courier": {
    "id": 3,
    "title": "Иван",
    "courierPresence": {
      "id": 1,
      "shiftStatus": "ONLINE",
      "vehicleType": "BIKE",
      "lastSeenAt": "2026-10-20T12:05:00.000Z"
    },
    "lastShift": {
      "id": 12,
      "startAt": "2026-10-20T08:00:00.000Z",
      "endAt": null
    },
    "inProgressRouteIds": [42, 51]
  }
}
```

| HTTP | Когда |
| --- | --- |
| 404 | User не найден или не COURIER |

---

## `GET /users/customers`

```http
GET /users/customers?page=1&limit=50
Authorization: Bearer <admin_token>
```

Только `role === CUSTOMER`, сортировка `id asc`.

**200** — `PaginatedUsers`  
В каждом `item.customer` — `senderData` / `legalData` (если заполнены).

---

## `GET /users/customers/:userId`

```http
GET /users/customers/8
Authorization: Bearer <admin_token>
```

Полный `PublicUser` с `role: CUSTOMER`.  
Нет пользователя / не клиент → **404**.

**200** — `PublicUser`

```json
{
  "id": 8,
  "phone": "+375297778899",
  "role": "CUSTOMER",
  "createdAt": "2026-09-15T09:00:00.000Z",
  "updatedAt": "2026-10-10T11:00:00.000Z",
  "customer": {
    "id": 5,
    "title": "ООО Ромашка",
    "senderData": {
      "id": 1,
      "address": "ул. Ленина 1",
      "latitude": 53.9,
      "longitude": 27.56,
      "phone": "291112233",
      "entrance": "1",
      "floor": "2",
      "flat": "10"
    },
    "legalData": {
      "id": 1,
      "organizationName": "ООО Ромашка",
      "unp": "123456789",
      "address": null,
      "phone": null,
      "email": null,
      "postcode": null,
      "responsiblePerson": null,
      "basedOn": null,
      "currentAccount": null,
      "bankName": null,
      "bankBin": null,
      "bankAddress": null,
      "bankPostcode": null
    }
  }
}
```

| HTTP | Когда |
| --- | --- |
| 404 | User не найден или не CUSTOMER |

---

## Ошибки

| Domain error | HTTP | Сообщение |
| --- | --- | --- |
| `UserNotFoundError` | 404 | `Пользователь не найден` |

Код: `src/users/`.
