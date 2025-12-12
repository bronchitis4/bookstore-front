# Django Backend Prompt для Bookstore API

Створи повноцінний Django REST API бекенд для інформаційної системи онлайн-книжарні з підтримкою трьох ролей користувачів: customer (покупець), manager (менеджер), admin (адміністратор).

## Технологічний стек

- **Django 5.x** - веб-фреймворк
- **Django REST Framework (DRF)** - REST API
- **PostgreSQL** - база даних
- **JWT Authentication** (djangorestframework-simplejwt) - автентифікація
- **django-cors-headers** - CORS
- **django-filter** - фільтрація
- **Pillow** - обробка зображень (опціонально)
- **drf-yasg** або **drf-spectacular** - документація API (Swagger)

## Структура бази даних

Реалізуй моделі згідно зі схемою database-schema.dbml:

### Моделі:

1. **User** (розширення AbstractUser):
   - id (UUID)
   - email (unique)
   - password (hashed)
   - name
   - role (customer/manager/admin)
   - is_active
   - created_at, updated_at

2. **Category**:
   - id (UUID)
   - name (unique)
   - slug (unique)
   - description
   - created_at

3. **Genre**:
   - id (UUID)
   - name (unique)
   - slug (unique)

4. **Book**:
   - id (UUID)
   - title
   - author
   - description (TextField)
   - price (Decimal)
   - category (ForeignKey -> Category)
   - genre (ForeignKey -> Genre, nullable)
   - language (default='Ukrainian')
   - stock (Integer)
   - cover_image (ImageField/URLField)
   - published_year
   - isbn (unique)
   - created_at, updated_at
   - Індекси: title, author, published_year, price

5. **Order**:
   - id (UUID)
   - user (ForeignKey -> User)
   - total_price (Decimal)
   - status (new/processing/completed/cancelled)
   - created_at, updated_at
   - Індекси: user_id, status

6. **OrderAddress**:
   - id (UUID)
   - order (OneToOne -> Order)
   - full_name
   - phone
   - address_line1, address_line2
   - city, state
   - postal_code
   - country (default='Ukraine')

7. **OrderItem**:
   - id (UUID)
   - order (ForeignKey -> Order)
   - book (ForeignKey -> Book)
   - quantity
   - price (ціна на момент замовлення)
   - created_at

8. **CartItem**:
   - id (UUID)
   - user (ForeignKey -> User)
   - book (ForeignKey -> Book)
   - quantity (default=1)
   - created_at, updated_at
   - Unique together: (user, book)

9. **Favorite**:
   - id (UUID)
   - user (ForeignKey -> User)
   - book (ForeignKey -> Book)
   - created_at
   - Unique together: (user, book)

10. **Review** (опціонально):
    - id (UUID)
    - book (ForeignKey -> Book)
    - user (ForeignKey -> User)
    - rating (1-5)
    - comment (TextField)
    - created_at, updated_at

11. **OrderStatusHistory**:
    - id (UUID)
    - order (ForeignKey -> Order)
    - status
    - changed_by (ForeignKey -> User, nullable)
    - comment
    - created_at

## API Endpoints

### Authentication (`/api/auth/`)

1. **POST /auth/register** - реєстрація
   ```json
   Request: { "email", "password", "name" }
   Response: { "user": {...}, "access": "...", "refresh": "..." }
   ```

2. **POST /auth/login** - вхід
   ```json
   Request: { "email", "password" }
   Response: { "user": {...}, "access": "...", "refresh": "..." }
   ```

3. **POST /auth/token/refresh** - оновлення токену
4. **GET /auth/me** - отримати поточного користувача (authenticated)
5. **POST /auth/logout** - вихід (опціонально, invalidate token)

### Books (`/api/books/`)

1. **GET /books/** - список книг з фільтрацією
   - Query params:
     - `search` - пошук по title/author
     - `category` - фільтр по category_id або slug
     - `genre` - фільтр по genre_id або slug
     - `language` - фільтр по мові
     - `min_price`, `max_price` - діапазон ціни
     - `min_year`, `max_year` - діапазон року видання
     - `ordering` - сортування (title, author, price, published_year, -price тощо)
     - `page`, `page_size` - пагінація
   - Response: `{ "count": ..., "next": ..., "previous": ..., "results": [...] }`

2. **GET /books/{id}/** - деталі книги
3. **POST /books/** - створити книгу (тільки admin)
4. **PUT/PATCH /books/{id}/** - оновити книгу (тільки admin)
5. **DELETE /books/{id}/** - видалити книгу (тільки admin)

### Categories (`/api/categories/`)

1. **GET /categories/** - список категорій
2. **POST /categories/** - створити категорію (admin)
3. **PUT/PATCH /categories/{id}/** - оновити (admin)
4. **DELETE /categories/{id}/** - видалити (admin)

### Genres (`/api/genres/`)

1. **GET /genres/** - список жанрів
2. **POST /genres/** - створити жанр (admin)
3. **PUT/PATCH /genres/{id}/** - оновити (admin)
4. **DELETE /genres/{id}/** - видалити (admin)

### Orders (`/api/orders/`)

1. **GET /orders/** - список замовлень
   - customer: тільки свої замовлення
   - manager/admin: всі замовлення
   - Фільтри: `status`, `user_id` (manager/admin)

2. **GET /orders/{id}/** - деталі замовлення
   - customer: тільки свої
   - manager/admin: будь-які

3. **POST /orders/** - створити замовлення (authenticated)
   ```json
   Request: {
     "items": [{ "book_id": "...", "quantity": 2 }],
     "address": { "full_name": "...", "phone": "...", ... }
   }
   ```

4. **PATCH /orders/{id}/status/** - змінити статус (manager/admin)
   ```json
   Request: { "status": "processing", "comment": "..." }
   ```
   - Автоматично створює запис в OrderStatusHistory

5. **DELETE /orders/{id}/** - скасувати замовлення
   - customer: тільки якщо status='new'
   - admin: будь-які

### Cart (`/api/cart/`)

1. **GET /cart/** - отримати кошик поточного користувача
2. **POST /cart/** - додати товар в кошик
   ```json
   Request: { "book_id": "...", "quantity": 1 }
   ```
3. **PATCH /cart/{book_id}/** - оновити кількість
   ```json
   Request: { "quantity": 3 }
   ```
4. **DELETE /cart/{book_id}/** - видалити з кошика
5. **DELETE /cart/clear/** - очистити весь кошик

### Favorites (`/api/favorites/`)

1. **GET /favorites/** - список обраних книг
2. **POST /favorites/** - додати в обране
   ```json
   Request: { "book_id": "..." }
   ```
3. **DELETE /favorites/{book_id}/** - видалити з обраного

### Users (`/api/users/`)

1. **GET /users/profile/** - профіль поточного користувача
2. **PATCH /users/profile/** - оновити профіль
3. **GET /users/** - список користувачів (admin)
4. **GET /users/{id}/** - деталі користувача (admin)

### Reviews (`/api/reviews/`) - опціонально

1. **GET /reviews/?book_id=...** - відгуки книги
2. **POST /reviews/** - створити відгук
3. **PUT/PATCH /reviews/{id}/** - оновити свій відгук
4. **DELETE /reviews/{id}/** - видалити свій відгук

## Permissions & Authorization

Реалізуй кастомні permissions:

1. **IsAdminUser** - тільки admin
2. **IsManagerOrAdmin** - manager або admin
3. **IsCustomerOrReadOnly** - customer може read, admin може all
4. **IsOwnerOrAdmin** - власник об'єкта або admin

## Бізнес-логіка

1. **При створенні замовлення**:
   - Перевірити наявність книг (stock >= quantity)
   - Зменшити stock для кожної книги
   - Створити OrderItems з поточною ціною книги
   - Розрахувати total_price
   - Створити OrderAddress
   - Очистити кошик користувача
   - Створити запис в OrderStatusHistory

2. **При зміні статусу замовлення**:
   - Перевірити права (manager/admin)
   - Створити запис в OrderStatusHistory
   - Якщо cancelled - повернути stock

3. **При видаленні замовлення**:
   - Тільки якщо status='new' (для customer)
   - Повернути stock
   - Встановити status='cancelled'

4. **При додаванні в кошик**:
   - Якщо книга вже в кошику - збільшити quantity
   - Перевірити stock

## Валідація

1. Email - унікальний, валідний формат
2. Password - мінімум 8 символів
3. Price - > 0
4. Stock - >= 0
5. Rating - 1-5
6. Quantity - > 0
7. Year - 1000-поточний рік
8. ISBN - валідний формат (опціонально)

## Seed Data (management command)

Створи команду `python manage.py seed_data` для наповнення БД:

1. **Користувачі**:
   - admin@test.com / password (admin)
   - manager@test.com / password (manager)
   - customer@test.com / password (customer)

2. **Категорії**: fiction, non-fiction, science, history, self-help, children
3. **Жанри**: fantasy, detective, romance, thriller, horror, biography, poetry, drama, adventure, classic
4. **Книги**: мінімум 20 книг з різними параметрами

## CORS налаштування

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:5173",
]
```

## Settings

```python
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 12,
    'DEFAULT_FILTER_BACKENDS': [
        'django_filters.rest_framework.DjangoFilterBackend',
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ],
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=24),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
}
```

## Структура проекту

```
bookstore/
├── manage.py
├── bookstore/
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── apps/
│   ├── users/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── permissions.py
│   ├── books/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── filters.py
│   │   └── admin.py
│   ├── orders/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── signals.py
│   └── cart/
│       ├── models.py
│       ├── serializers.py
│       └── views.py
└── requirements.txt
```

## Додаткові вимоги

1. Використовуй UUID для всіх ID
2. Всі timestamps в UTC
3. Логування помилок
4. Unit тести для критичної бізнес-логіки
5. Swagger/OpenAPI документація
6. Django Admin налаштований для всіх моделей
7. Signals для автоматичних дій (наприклад, після створення замовлення)
8. Pagination для всіх списків
9. Proper error handling з детальними повідомленнями

## Запуск проекту

```bash
# Створення середовища
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Встановлення залежностей
pip install -r requirements.txt

# Міграції
python manage.py makemigrations
python manage.py migrate

# Seed даних
python manage.py seed_data

# Запуск сервера
python manage.py runserver 0.0.0.0:5000
```

API буде доступне на `http://localhost:5000/api/`
Swagger документація на `http://localhost:5000/api/docs/`

## Пріоритети реалізації

1. **Фаза 1 (MVP)**:
   - User authentication (JWT)
   - Books CRUD (з фільтрацією)
   - Orders (створення, перегляд)
   - Базові permissions

2. **Фаза 2**:
   - Cart functionality
   - Favorites
   - Order status management
   - OrderStatusHistory

3. **Фаза 3**:
   - Reviews
   - Advanced filtering
   - Statistics endpoints
   - Admin dashboard API

Реалізуй повноцінний робочий бекенд з усіма моделями, serializers, views, permissions та бізнес-логікою!
