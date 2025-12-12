# Bookstore Frontend - API Integration Guide

## Що змінено

Фронтенд тепер повністю підключений до Django бекенду на `http://localhost:7000/api`

### Оновлені файли:

✅ **Services (API clients):**
- `src/utils/axios.js` - Axios instance з JWT interceptors
- `src/services/authService.js` - Login, register, logout, refresh token
- `src/services/bookService.js` - CRUD книг з фільтрацією
- `src/services/orderService.js` - Замовлення, статуси, історія
- `src/services/userService.js` - Профіль користувача
- `src/services/cartService.js` - Кошик (NEW)
- `src/services/favoritesService.js` - Обране (NEW)

✅ **Redux Slices (async thunks):**
- `src/store/userSlice.js` - loginAsync, registerAsync, logoutAsync
- `src/store/booksSlice.js` - fetchBooks, createBookAsync, updateBookAsync
- `src/store/cartSlice.js` - fetchCart, addToCartAsync, updateCartItemAsync
- `src/store/ordersSlice.js` - fetchOrders, createOrderAsync, updateOrderStatusAsync

✅ **Config:**
- `.env.local` - `VITE_API_URL=http://localhost:7000/api`

## Як запустити

### 1. Запустити бекенд (Django)
```bash
cd ../bookstore-back
python manage.py runserver 0.0.0.0:7000
```

### 2. Запустити фронтенд
```bash
npm run dev
```

Фронтенд буде на `http://localhost:5173`

## Тестові акаунти

```
Admin:
  email: admin@test.com
  password: password

Manager:
  email: manager@test.com
  password: password

Customer:
  email: customer@test.com
  password: password
```

## Основні зміни

### JWT Authentication
- Access token зберігається в `localStorage`
- Автоматично додається до всіх запитів через axios interceptor
- При 401 помилці - автоматичний редірект на /login

### API Endpoints використовуються:
- `/auth/login/` - вхід
- `/auth/register/` - реєстрація
- `/auth/me/` - поточний користувач
- `/auth/logout/` - вихід
- `/books/` - список книг з фільтрацією
- `/books/{id}/` - деталі книги
- `/cart/` - кошик
- `/cart/add/` - додати в кошик
- `/favorites/` - обране
- `/orders/` - замовлення
- `/orders/{id}/status/` - зміна статусу

### Фільтрація книг
API підтримує query параметри:
- `search` - пошук по назві/автору
- `category` - UUID або slug категорії
- `genre` - UUID або slug жанру
- `language` - мова
- `min_price`, `max_price` - діапазон цін
- `min_year`, `max_year` - рік видання
- `ordering` - сортування (title, -price, published_year)

### Error Handling
Всі помилки API повертаються через `rejectWithValue` в Redux thunks і відображаються через toast notifications.

## Troubleshooting

**Якщо backend не відповідає:**
1. Перевір чи запущений Django: `http://localhost:7000/api/docs/`
2. Перевір CORS налаштування в Django
3. Перевір консоль браузера для помилок

**401 Unauthorized:**
- Перелогінься (токен прострочений або невалідний)
- Перевір чи правильний email/password

**CORS errors:**
- В Django settings додай `http://localhost:5173` до CORS_ALLOWED_ORIGINS

**Network errors:**
- Перевір чи запущений бекенд на порту 7000
- Перевір .env.local: `VITE_API_URL=http://localhost:7000/api`
