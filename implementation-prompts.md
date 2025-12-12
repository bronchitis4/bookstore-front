# Implementation Prompts for PDF Invoice System

## 1. Django Backend Implementation

```
Створи Django endpoint для генерації рахунків-фактур у PDF форматі.

ВИМОГИ:
1. Endpoint: GET /api/orders/<uuid:order_id>/invoice/
2. Доступ тільки для авторизованих користувачів (IsAuthenticated)
3. Користувач може завантажити рахунок тільки свого замовлення
4. Django збирає дані замовлення з бази даних (Order model з OrderItem)
5. Формує JSON згідно зі специфікацією (див. нижче)
6. Відправляє POST запит на C++ сервіс http://localhost:8001/api/generate-invoice
7. Отримує PDF як binary response
8. Повертає PDF клієнту з правильними headers

СТРУКТУРА JSON для C++ сервісу:
{
  "order_id": "uuid замовлення",
  "invoice_number": "INV-{order_id перші 8 символів}",
  "created_at": "ISO 8601 дата створення",
  "customer": {
    "full_name": "з Order.full_name",
    "email": "з User.email",
    "phone": "з Order.phone",
    "address": {
      "line1": "Order.address_line1",
      "line2": "Order.address_line2",
      "city": "Order.city",
      "state": "Order.state",
      "postal_code": "Order.postal_code",
      "country": "Order.country"
    }
  },
  "items": [
    // для кожного OrderItem:
    {
      "number": індекс + 1,
      "book_title": "OrderItem.book.title",
      "author": "OrderItem.book.author",
      "price": float(OrderItem.price),
      "quantity": OrderItem.quantity,
      "subtotal": float(OrderItem.price * OrderItem.quantity)
    }
  ],
  "totals": {
    "items_count": сума всіх quantity,
    "subtotal": загальна сума без ПДВ (total / 1.2),
    "vat": ПДВ 20% (total - total / 1.2),
    "shipping": 50.00 (фіксована вартість),
    "total": Order.total_price,
    "currency": "UAH"
  },
  "payment_method": "Готівка при отриманні",
  "status": Order.get_status_display()
}

MODELS (для контексту):
- Order: id (UUID), user (FK), full_name, phone, address_line1, address_line2, city, state, postal_code, country, total_price, status, created_at
- OrderItem: order (FK), book (FK), quantity, price
- Book: title, author

ОБРОБКА ПОМИЛОК:
- Order.DoesNotExist → 404 "Замовлення не знайдено"
- order.user != request.user → 403 "Доступ заборонено"
- Timeout від C++ сервісу → 503 "Сервіс тимчасово недоступний"
- Інші помилки → 500 з логуванням

RESPONSE:
- Content-Type: application/pdf
- Content-Disposition: attachment; filename="invoice-{order_id}.pdf"
- Binary PDF data

Додай цей endpoint в urls.py:
path('orders/<uuid:order_id>/invoice/', views.download_invoice, name='download-invoice')

Використай бібліотеку requests для HTTP запитів до C++ сервісу.
Додай timeout=10 секунд для запиту.
```

---

## 2. C++ PDF Service Implementation

```
Створи мікросервіс на C++ для генерації PDF рахунків-фактур.

ТЕХНОЛОГІЇ:
- C++17 або новіше
- HTTP server: cpp-httplib або Crow (простий REST API)
- PDF generation: libharu (PoDoFo як альтернатива)
- JSON parsing: nlohmann/json
- Шрифти: DejaVu Sans (підтримка кирилиці UTF-8)

АРХІТЕКТУРА:
```
src/
├── main.cpp              # HTTP server setup
├── invoice_generator.h   # PDF generation logic
├── invoice_generator.cpp
├── models/
│   └── invoice_data.h   # Структури даних
└── fonts/
    └── DejaVuSans.ttf   # Кириличний шрифт
```

ENDPOINT:
POST /api/generate-invoice
Content-Type: application/json

INPUT JSON (приклад):
{
  "order_id": "123e4567-e89b-12d3-a456-426614174000",
  "invoice_number": "INV-12345678",
  "created_at": "2025-12-12T14:30:00Z",
  "customer": {
    "full_name": "Іванов Іван Іванович",
    "email": "ivan@example.com",
    "phone": "+380501234567",
    "address": {
      "line1": "вул. Хрещатик, 1, кв. 42",
      "line2": "під'їзд 2, поверх 5",
      "city": "Київ",
      "state": "Київська область",
      "postal_code": "01001",
      "country": "Україна"
    }
  },
  "items": [
    {
      "number": 1,
      "book_title": "Кобзар",
      "author": "Тарас Шевченко",
      "price": 250.00,
      "quantity": 2,
      "subtotal": 500.00
    }
  ],
  "totals": {
    "items_count": 3,
    "subtotal": 680.00,
    "vat": 136.00,
    "shipping": 50.00,
    "total": 866.00,
    "currency": "UAH"
  },
  "payment_method": "Готівка при отриманні",
  "status": "Нове замовлення"
}

СТРУКТУРА PDF (A4, портрет):

1. HEADER (top 40mm):
   - Лого: зліва (якщо є файл logo.png)
   - "BOOKSTORE" - жирний, 24pt, оранжевий (#EA580C)
   - "РАХУНОК-ФАКТУРА" - 18pt, сірий
   - Номер: "INV-12345678" - 14pt
   - Дата: "12.12.2025" - 12pt

2. SELLER INFO (2 колонки, ліва):
   Заголовок: "Продавець" - жирний, 12pt
   Bookstore LLC
   Email: info@bookstore.com
   Телефон: +38 (000) 000-00-00
   Адреса: м. Київ, вул. Прикладна, 123
   ЄДРПОУ: 12345678

3. CUSTOMER INFO (2 колонки, права):
   Заголовок: "Покупець" - жирний, 12pt
   ПІБ: {customer.full_name}
   Email: {customer.email}
   Телефон: {customer.phone}
   Адреса доставки:
     {address.line1}
     {address.line2}
     {city}, {state} {postal_code}
     {country}

4. ITEMS TABLE:
   Колонки: № | Назва книги | Автор | Ціна за од. | Кількість | Сума
   Header: оранжевий фон (#F59E0B), білий текст, 10pt жирний
   Rows: чергування білий/світло-сірий (#F9FAFB), 9pt
   Borders: сірі лінії (#E5E7EB)
   Вирівнювання: № - center, текст - left, числа - right

5. TOTALS (права колонка):
   Разом товарів: {items_count} шт.
   Сума без ПДВ: {subtotal} ₴
   ПДВ (20%): {vat} ₴
   Доставка: {shipping} ₴
   ──────────────────
   ВСЬОГО ДО СПЛАТИ: {total} ₴  <- жирний, 14pt, оранжевий

6. FOOTER:
   Спосіб оплати: {payment_method}
   Статус замовлення: {status}
   
   Дякуємо за покупку! 📚
   Зберігайте цей документ до отримання товару.
   
   ─────────────────────────
   Згенеровано автоматично
   {current_datetime}

СТИЛІЗАЦІЯ:
- Шрифт: DejaVu Sans (regular, bold)
- Розмір сторінки: A4 (210×297 мм)
- Margins: 20mm з усіх боків
- Кольори:
  * Заголовки: #EA580C (RGB: 234, 88, 12)
  * Акценти: #F59E0B (RGB: 245, 158, 11)
  * Текст: #374151 (RGB: 55, 65, 81)
  * Сірий: #6B7280 (RGB: 107, 114, 128)
  * Таблиця header: #F59E0B
  * Таблиця borders: #E5E7EB (RGB: 229, 231, 235)

RESPONSE:
200 OK
Content-Type: application/pdf
Content-Length: {size}
Body: binary PDF data

ERROR HANDLING:
- Invalid JSON → 400 Bad Request
- Missing required fields → 400 Bad Request
- PDF generation error → 500 Internal Server Error
- Логування всіх помилок в stderr

SERVER CONFIG:
- Port: 8001
- Host: localhost
- Timeout: 30 seconds
- Max request size: 1MB

BUILD:
- CMakeLists.txt для збірки
- Залежності: libharu, cpp-httplib, nlohmann-json
- C++17 standard

ПРИКЛАД libharu коду:
```cpp
HPDF_Doc pdf = HPDF_New(NULL, NULL);
HPDF_Page page = HPDF_AddPage(pdf);
HPDF_Page_SetSize(page, HPDF_PAGE_SIZE_A4, HPDF_PAGE_PORTRAIT);

// Load UTF-8 font
const char *font_name = HPDF_LoadTTFontFromFile(pdf, "fonts/DejaVuSans.ttf", HPDF_TRUE);
HPDF_Font font = HPDF_GetFont(pdf, font_name, "UTF-8");

// Draw text
HPDF_Page_BeginText(page);
HPDF_Page_SetFontAndSize(page, font, 12);
HPDF_Page_TextOut(page, 50, 800, "Текст кирилицею");
HPDF_Page_EndText(page);

// Save to memory
HPDF_SaveToStream(pdf);
// Return stream as HTTP response
```

ЗАПУСК:
./pdf_service
Listening on http://localhost:8001
```

---

## 3. React Frontend Integration

```
Додай функціонал завантаження PDF рахунків в OrderHistoryPage.

ВИМОГИ:
1. Для кожного замовлення додати кнопку "Завантажити рахунок"
2. При кліку відправляти GET запит на /api/orders/{order_id}/invoice/
3. responseType: 'blob' для отримання binary data
4. Створювати blob URL і автоматично скачувати файл
5. Показувати toast.success("Рахунок завантажено!") при успіху
6. Показувати toast.error("Помилка завантаження") при помилці
7. Додати loading state для кнопки під час завантаження

ПРИКЛАД КОДУ:

```javascript
// OrderHistoryPage.jsx
const [downloadingId, setDownloadingId] = useState(null);

const downloadInvoice = async (orderId) => {
  setDownloadingId(orderId);
  
  try {
    const response = await axios.get(
      `/orders/${orderId}/invoice/`,
      { responseType: 'blob' }
    );
    
    // Create blob URL
    const url = window.URL.createObjectURL(new Blob([response.data]));
    
    // Create invisible link and trigger download
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice-${orderId}.pdf`);
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    link.remove();
    window.URL.revokeObjectURL(url);
    
    toast.success('Рахунок завантажено!');
  } catch (error) {
    console.error('Invoice download error:', error);
    toast.error(error.response?.data?.message || 'Помилка завантаження рахунку');
  } finally {
    setDownloadingId(null);
  }
};

// В JSX для кожного замовлення:
<button
  onClick={() => downloadInvoice(order.id)}
  disabled={downloadingId === order.id}
  className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-lg transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
>
  {downloadingId === order.id ? (
    <>
      <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
      Завантаження...
    </>
  ) : (
    <>📄 Завантажити рахунок</>
  )}
</button>
```

ТЕСТУВАННЯ:
1. Створити тестове замовлення
2. Перейти на сторінку історії замовлень
3. Натиснути "Завантажити рахунок"
4. Перевірити що PDF файл завантажується
5. Відкрити PDF і перевірити що всі дані коректні (кирилиця, форматування)
```

---

## Frontend API Documentation

### 📄 Завантаження PDF Рахунків

**Endpoint:** `GET /api/orders/{order_id}/invoice/`

**Доступ:** Authenticated (тільки власник замовлення або manager/admin)

**Headers:**
```
Authorization: Bearer {access_token}
```

**Response:**

**Success (200):**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="invoice-{order_id}.pdf"
Body: Binary PDF data
```

**Errors:**
- **403 Forbidden:**
  ```json
  {
    "error": "Доступ заборонено"
  }
  ```
  *Причина:* Користувач намагається завантажити чужий рахунок

- **404 Not Found:**
  ```json
  {
    "error": "Замовлення не знайдено"
  }
  ```
  *Причина:* Замовлення з таким ID не існує

- **503 Service Unavailable:**
  ```json
  {
    "error": "Сервіс тимчасово недоступний"
  }
  ```
  *Причина:* PDF сервіс не відповідає або timeout

**Приклад використання:**
```javascript
// axios з responseType: 'blob' для binary data
const response = await axios.get(`/orders/${orderId}/invoice/`, {
  responseType: 'blob'
});

// Створити blob URL і завантажити
const url = window.URL.createObjectURL(new Blob([response.data]));
const link = document.createElement('a');
link.href = url;
link.download = `invoice-${orderId}.pdf`;
link.click();
```

---

## Testing Checklist

### Django Backend
- [ ] Endpoint доступний тільки авторизованим користувачам
- [ ] Користувач не може завантажити чужий рахунок (403)
- [ ] Правильно формується JSON для C++ сервісу
- [ ] Обробка timeout від C++ сервісу
- [ ] Правильні Content-Type та Content-Disposition headers
- [ ] Логування помилок

### C++ Service
- [ ] Сервіс запускається на localhost:8001
- [ ] Приймає POST /api/generate-invoice
- [ ] Парсить JSON з кирилицею (UTF-8)
- [ ] Генерує PDF з правильним форматуванням
- [ ] Підтримка кирилиці в PDF (DejaVu Sans)
- [ ] Таблиця з товарами коректно відображається
- [ ] Всі підсумки розраховуються правильно
- [ ] Повертає binary PDF data

### Frontend
- [ ] Кнопка "Завантажити рахунок" відображається
- [ ] Loading state під час завантаження
- [ ] Файл автоматично скачується
- [ ] Ім'я файлу: invoice-{order_id}.pdf
- [ ] Toast повідомлення про успіх/помилку
- [ ] Обробка помилок (403, 404, 500, 503)

### Integration
- [ ] Full flow: React → Django → C++ → Django → React
- [ ] Timeout handling
- [ ] Кирилиця коректно відображається в PDF
- [ ] Всі дані з замовлення присутні в PDF
- [ ] PDF відкривається в Adobe Reader / Chrome без помилок
