# Reviews API Specification

## Endpoints

### 1️⃣ GET /api/books/reviews/ - Список відгуків

**Доступ:** Публічний (без авторизації)

**Query Parameters:**
- `book_id` (UUID) - Фільтр по конкретній книзі

**Приклад запиту:**
```
GET /api/books/reviews/?book_id=123e4567-e89b-12d3-a456-426614174000
```

**Response 200:**
```json
[
  {
    "id": "uuid",
    "book": "book-uuid",
    "user": "user-uuid",
    "user_name": "John Doe",
    "rating": 5,
    "comment": "Чудова книга!",
    "created_at": "2025-12-12T10:00:00Z",
    "updated_at": "2025-12-12T10:00:00Z"
  },
  {
    "id": "uuid-2",
    "book": "book-uuid",
    "user": "user-uuid-2",
    "user_name": "Jane Smith",
    "rating": 4,
    "comment": "Дуже цікавий сюжет, рекомендую!",
    "created_at": "2025-12-11T15:30:00Z",
    "updated_at": "2025-12-11T15:30:00Z"
  }
]
```

---

### 2️⃣ POST /api/books/reviews/ - Створити відгук

**Доступ:** Authenticated (тільки авторизовані користувачі)

**Headers:**
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "book": "book-uuid",
  "rating": 5,
  "comment": "Відмінна книга, рекомендую!"
}
```

**Валідація:**
- `rating`: Обов'язково, число від 1 до 5
- `comment`: Обов'язково, текст
- `book`: Обов'язково, UUID книги
- **Обмеження:** Один користувач може залишити лише один відгук на одну книгу

**Response 201 Created:**
```json
{
  "id": "new-uuid",
  "book": "book-uuid",
  "user": "user-uuid",
  "user_name": "Current User",
  "rating": 5,
  "comment": "Відмінна книга, рекомендую!",
  "created_at": "2025-12-12T14:30:00Z",
  "updated_at": "2025-12-12T14:30:00Z"
}
```

**Response 400 Bad Request:**
```json
{
  "rating": ["Rating must be between 1 and 5."],
  "comment": ["This field is required."]
}
```

**Response 400 (Duplicate):**
```json
{
  "non_field_errors": ["The fields book, user must make a unique set."]
}
```

**Response 401 Unauthorized:**
```json
{
  "detail": "Authentication credentials were not provided."
}
```

---

## Frontend Implementation

### 1. Review Service (`src/services/reviewService.js`)

```javascript
import axios from '../utils/axios';

const reviewService = {
  // Отримати відгуки для конкретної книги
  getReviews: async (bookId) => {
    const response = await axios.get(`/books/reviews/`, {
      params: { book_id: bookId }
    });
    return response.data;
  },

  // Створити відгук
  createReview: async (reviewData) => {
    const response = await axios.post('/books/reviews/', reviewData);
    return response.data;
  }
};

export default reviewService;
```

### 2. Reviews Slice (`src/store/reviewsSlice.js`)

```javascript
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import reviewService from '../services/reviewService';

export const fetchReviews = createAsyncThunk(
  'reviews/fetchReviews',
  async (bookId, { rejectWithValue }) => {
    try {
      const data = await reviewService.getReviews(bookId);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch reviews');
    }
  }
);

export const createReviewAsync = createAsyncThunk(
  'reviews/createReview',
  async (reviewData, { rejectWithValue }) => {
    try {
      const data = await reviewService.createReview(reviewData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  items: [],
  loading: false,
  error: null,
};

const reviewsSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    clearReviews: (state) => {
      state.items = [];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createReviewAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReviewAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload);
      })
      .addCase(createReviewAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearReviews } = reviewsSlice.actions;
export default reviewsSlice.reducer;
```

### 3. Reviews Component (`src/components/reviews/ReviewsSection.jsx`)

```jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReviews, createReviewAsync } from '../../store/reviewsSlice';
import toast from 'react-hot-toast';

export function ReviewsSection({ bookId }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const { items: reviews, loading } = useSelector((state) => state.reviews);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (bookId) {
      dispatch(fetchReviews(bookId));
    }
  }, [bookId, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Увійдіть щоб залишити відгук');
      return;
    }

    if (!comment.trim()) {
      toast.error('Будь ласка, напишіть коментар');
      return;
    }

    setSubmitting(true);
    try {
      await dispatch(createReviewAsync({
        book: bookId,
        rating,
        comment: comment.trim()
      })).unwrap();
      
      toast.success('Відгук додано!');
      setComment('');
      setRating(5);
      setShowForm(false);
    } catch (error) {
      if (error.non_field_errors) {
        toast.error('Ви вже залишили відгук на цю книгу');
      } else if (error.rating) {
        toast.error(error.rating[0]);
      } else {
        toast.error('Помилка при додаванні відгуку');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Відгуки</h2>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2 mt-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={star <= Math.round(averageRating) ? 'text-amber-500' : 'text-gray-300'}
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="text-gray-600">
                {averageRating} ({reviews.length} {reviews.length === 1 ? 'відгук' : 'відгуків'})
              </span>
            </div>
          )}
        </div>
        {user && !showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-lg transition shadow-md"
          >
            Написати відгук
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-amber-50 rounded-lg">
          <h3 className="font-bold mb-3">Ваш відгук</h3>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Оцінка:</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="text-3xl focus:outline-none"
                >
                  <span className={star <= rating ? 'text-amber-500' : 'text-gray-300'}>
                    ★
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Коментар:</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
              rows="4"
              placeholder="Поділіться враженнями про книгу..."
              required
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-lg transition shadow-md disabled:opacity-50"
            >
              {submitting ? 'Відправка...' : 'Опублікувати'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg transition"
            >
              Скасувати
            </button>
          </div>
        </form>
      )}

      {loading && reviews.length === 0 ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Поки що немає відгуків. Будьте першим!</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="border-b pb-4 last:border-b-0">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold">{review.user_name}</p>
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={star <= review.rating ? 'text-amber-500' : 'text-gray-300'}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(review.created_at).toLocaleDateString('uk-UA')}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-gray-700">{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

### 4. Додати в BookDetailsPage

```jsx
import { ReviewsSection } from '../components/reviews/ReviewsSection';

// В JSX після опису книги:
<ReviewsSection bookId={book.id} />
```

### 5. Додати reducer в store

```javascript
// src/store/index.js
import reviewsReducer from './reviewsSlice';

export const store = configureStore({
  reducer: {
    // ...інші reducers
    reviews: reviewsReducer,
  },
});
```

---

## Особливості

✅ **Публічний перегляд** - Відгуки можуть бачити всі (без авторизації)

✅ **Авторизація для створення** - Тільки зареєстровані можуть залишати відгуки

✅ **Один відгук = один користувач** - Дублікати заборонені

✅ **Зірки (1-5)** - Візуальний rating з середнім значенням

✅ **Real-time оновлення** - Новий відгук відразу з'являється в списку

✅ **Валідація** - Перевірка rating та comment
