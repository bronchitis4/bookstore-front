# Bookstore Backend API Specification

## Base URL
```
http://localhost:5000/api
```

## Authentication
JWT Bearer Token у заголовку: `Authorization: Bearer <token>`

---

## Auth Endpoints

### POST /auth/register
Реєстрація нового користувача
```json
Request:
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}

Response: 200
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "customer"
  },
  "token": "jwt-token"
}
```

### POST /auth/login
Вхід користувача
```json
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response: 200
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "customer"
  },
  "token": "jwt-token"
}
```

### GET /auth/me
Отримати поточного користувача (потрібна авторизація)
```json
Response: 200
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "customer"
}
```

---

## Books Endpoints

### GET /books
Отримати список книг (з пагінацією, фільтрами, сортуванням)
```
Query params:
- page: number (default: 1)
- limit: number (default: 12)
- sort: string (title|price|createdAt)
- order: string (asc|desc)
- search: string
- category: string
- minPrice: number
- maxPrice: number

Response: 200
{
  "items": [...books],
  "total": 100,
  "page": 1,
  "limit": 12
}
```

### GET /books/:id
Отримати деталі книги
```json
Response: 200
{
  "id": "uuid",
  "title": "Book Title",
  "author": "Author Name",
  "description": "...",
  "price": 29.99,
  "category": "fiction",
  "stock": 50,
  "coverImage": "url",
  "publishedYear": 2023,
  "isbn": "978-..."
}
```

### POST /books
Створити нову книгу (тільки admin)
```json
Request:
{
  "title": "Book Title",
  "author": "Author Name",
  "description": "...",
  "price": 29.99,
  "category": "fiction",
  "stock": 50,
  "coverImage": "url",
  "publishedYear": 2023,
  "isbn": "978-..."
}

Response: 201
{...created book}
```

### PUT /books/:id
Оновити книгу (тільки admin)
```json
Request: (те саме що й POST)
Response: 200
{...updated book}
```

### DELETE /books/:id
Видалити книгу (тільки admin)
```
Response: 204 No Content
```

---

## Orders Endpoints

### GET /orders
Отримати всі замовлення (manager/admin)
```
Query params:
- page: number
- limit: number
- status: string (new|processing|completed|cancelled)
- userId: string

Response: 200
{
  "items": [...orders],
  "total": 50
}
```

### GET /orders/user/:userId
Отримати замовлення користувача
```json
Response: 200
{
  "items": [
    {
      "id": "uuid",
      "userId": "uuid",
      "items": [
        {
          "bookId": "uuid",
          "title": "Book Title",
          "author": "Author",
          "price": 29.99,
          "quantity": 2
        }
      ],
      "totalPrice": 59.98,
      "status": "new",
      "createdAt": "2024-...",
      "updatedAt": "2024-..."
    }
  ],
  "total": 10
}
```

### GET /orders/:id
Отримати деталі замовлення
```json
Response: 200
{...order with items}
```

### POST /orders
Створити нове замовлення
```json
Request:
{
  "items": [
    {
      "bookId": "uuid",
      "quantity": 2,
      "price": 29.99
    }
  ],
  "totalPrice": 59.98
}

Response: 201
{...created order}
```

### PUT /orders/:id/status
Оновити статус замовлення (manager/admin)
```json
Request:
{
  "status": "processing"
}

Response: 200
{...updated order}
```

### DELETE /orders/:id
Скасувати/видалити замовлення (admin або власник якщо status=new)
```
Response: 204 No Content
```

---

## Users Endpoints

### GET /users/profile
Отримати профіль поточного користувача
```json
Response: 200
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "customer"
}
```

### PUT /users/profile
Оновити профіль
```json
Request:
{
  "name": "New Name",
  "email": "newemail@example.com"
}

Response: 200
{...updated user}
```

### GET /users
Отримати всіх користувачів (admin)
```
Response: 200
{
  "items": [...users],
  "total": 100
}
```

### GET /users/:id
Отримати користувача по ID (admin)
```json
Response: 200
{...user}
```

---

## Cart Endpoints (Optional - можна зберігати в localStorage)

### GET /cart
Отримати кошик користувача
```json
Response: 200
{
  "items": [
    {
      "bookId": "uuid",
      "title": "...",
      "price": 29.99,
      "quantity": 2
    }
  ]
}
```

### POST /cart
Додати товар в кошик
```json
Request:
{
  "bookId": "uuid",
  "quantity": 1
}

Response: 201
{...cart}
```

### PUT /cart/:bookId
Оновити кількість
```json
Request:
{
  "quantity": 3
}

Response: 200
{...cart}
```

### DELETE /cart/:bookId
Видалити товар з кошика
```
Response: 204
```

---

## Error Responses

```json
400 Bad Request:
{
  "message": "Validation error",
  "errors": {...}
}

401 Unauthorized:
{
  "message": "Invalid credentials"
}

403 Forbidden:
{
  "message": "Access denied"
}

404 Not Found:
{
  "message": "Resource not found"
}

500 Internal Server Error:
{
  "message": "Server error"
}
```

---

## Middleware/Guards

1. **Authentication Middleware** - перевіряє JWT token
2. **Role Guard** - перевіряє роль користувача (customer/manager/admin)
3. **Validation Middleware** - валідує тіло запиту

## Рекомендації по стеку

**Backend:**
- Node.js + Express або NestJS
- PostgreSQL або MySQL
- Prisma або TypeORM
- JWT для авторизації
- bcrypt для хешування паролів
- class-validator для валідації

**Dev облікові дані для seed:**
```
Admin: admin@test.com / password
Manager: manager@test.com / password
Customer: customer@test.com / password
```
