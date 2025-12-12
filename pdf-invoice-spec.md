# PDF Invoice Specification

## Структура рахунку/накладної для книжкового магазину

### 1. Заголовок (Header)
- Логотип магазину (зображення)
- Назва: "BOOKSTORE"
- Тип документу: "РАХУНОК-ФАКТУРА" або "НАКЛАДНА"
- Номер документу: `INV-{order_id}`
- Дата створення: `created_at`

### 2. Інформація про продавця (Seller Info)
```
Bookstore LLC
Email: info@bookstore.com
Телефон: +38 (000) 000-00-00
Адреса: м. Київ, вул. Прикладна, 123
ЄДРПОУ: 12345678
```

### 3. Інформація про покупця (Customer Info)
```
ПІБ: {order.full_name}
Телефон: {order.phone}
Email: {user.email}
Адреса доставки:
  {order.address_line1}
  {order.address_line2} (якщо є)
  {order.city}, {order.state} {order.postal_code}
  {order.country}
```

### 4. Таблиця товарів (Items Table)

| № | Назва книги | Автор | Ціна за од. | Кількість | Сума |
|---|-------------|-------|-------------|-----------|------|
| 1 | {book.title} | {book.author} | {price} ₴ | {quantity} | {subtotal} ₴ |
| 2 | ... | ... | ... | ... | ... |

### 5. Підсумки (Totals)
```
Разом товарів: {total_items} шт.
Сума без ПДВ: {subtotal} ₴
ПДВ (20%): {vat} ₴
Доставка: {shipping_cost} ₴
────────────────────────────
ВСЬОГО ДО СПЛАТИ: {total_price} ₴
```

### 6. Додаткова інформація (Footer)
```
Спосіб оплати: {payment_method}
Статус замовлення: {status}

Дякуємо за покупку! 📚
Зберігайте цей документ до отримання товару.

──────────────────────────────
Згенеровано автоматично
{current_datetime}
```

---

## Структура JSON для передачі в C++ сервіс

```json
{
  "order_id": "123e4567-e89b-12d3-a456-426614174000",
  "invoice_number": "INV-00123",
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
    },
    {
      "number": 2,
      "book_title": "Захар Беркут",
      "author": "Іван Франко",
      "price": 180.00,
      "quantity": 1,
      "subtotal": 180.00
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
```

---

## Архітектура системи

```
┌─────────────┐      ┌──────────────┐      ┌─────────────────┐
│   React     │─────▶│    Django    │─────▶│  C++ PDF Service│
│  Frontend   │      │   Backend    │      │  (localhost:8001)│
└─────────────┘      └──────────────┘      └─────────────────┘
      │                     │                        │
      │                     │                        │
      └─────────────────────┴────────────────────────┘
           PDF повертається назад через Django
```

### Django Endpoint
```python
# views.py
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def download_invoice(request, order_id):
    # 1. Отримати замовлення з БД
    order = Order.objects.get(id=order_id, user=request.user)
    
    # 2. Підготувати JSON для C++ сервісу
    invoice_data = {
        "order_id": str(order.id),
        "invoice_number": f"INV-{order.id}",
        "created_at": order.created_at.isoformat(),
        "customer": {
            "full_name": order.full_name,
            "email": request.user.email,
            "phone": order.phone,
            "address": {
                "line1": order.address_line1,
                "line2": order.address_line2,
                "city": order.city,
                "state": order.state,
                "postal_code": order.postal_code,
                "country": order.country
            }
        },
        "items": [
            {
                "number": idx + 1,
                "book_title": item.book.title,
                "author": item.book.author,
                "price": float(item.price),
                "quantity": item.quantity,
                "subtotal": float(item.price * item.quantity)
            }
            for idx, item in enumerate(order.items.all())
        ],
        "totals": {
            "items_count": sum(item.quantity for item in order.items.all()),
            "subtotal": float(order.total_price / 1.2),  # без ПДВ
            "vat": float(order.total_price - order.total_price / 1.2),
            "shipping": 50.00,
            "total": float(order.total_price),
            "currency": "UAH"
        },
        "payment_method": "Готівка при отриманні",
        "status": order.get_status_display()
    }
    
    # 3. Відправити запит на C++ сервіс
    response = requests.post(
        'http://localhost:8001/api/generate-invoice',
        json=invoice_data,
        timeout=10
    )
    
    # 4. Повернути PDF
    return HttpResponse(
        response.content,
        content_type='application/pdf',
        headers={
            'Content-Disposition': f'attachment; filename="invoice-{order.id}.pdf"'
        }
    )

# urls.py
path('orders/<uuid:order_id>/invoice/', download_invoice)
```

### Frontend запит
```javascript
// OrderHistoryPage.jsx
const downloadInvoice = async (orderId) => {
  try {
    const response = await axios.get(
      `/orders/${orderId}/invoice/`,
      { responseType: 'blob' }
    );
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice-${orderId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    toast.success('Рахунок завантажено!');
  } catch (error) {
    toast.error('Помилка завантаження рахунку');
  }
};
```

---

## API Endpoint для C++ сервісу

### Request
```
POST /api/generate-invoice
Content-Type: application/json

{JSON з вищенаведеною структурою}
```

### Response
```
200 OK
Content-Type: application/pdf
Content-Disposition: attachment; filename="invoice-INV-00123.pdf"

{binary PDF data}
```

---

## Стиль PDF
- **Шрифт**: Liberation Sans або DejaVu Sans (підтримка кирилиці)
- **Розмір сторінки**: A4 (210×297 мм)
- **Відступи**: 20 мм з усіх боків
- **Кольори**: 
  - Заголовки: #EA580C (orange-600)
  - Акценти: #F59E0B (amber-500)
  - Текст: #374151 (gray-700)
  - Таблиця: сіра сітка #E5E7EB
