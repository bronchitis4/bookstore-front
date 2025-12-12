import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCartAsync } from '../store/cartSlice';
import { bookService } from '../services/bookService';
import { SkeletonLoader } from '../components/common/Loaders';
import { ReviewsSection } from '../components/reviews/ReviewsSection';
import toast from 'react-hot-toast';

export function BookDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const user = useSelector((state) => state.user.user);

  useEffect(() => {
    fetchBook();
  }, [id]);

  const fetchBook = async () => {
    setLoading(true);
    try {
      const data = await bookService.getBookById(id);
      setBook(data);
    } catch (error) {
      toast.error('Помилка при завантаженні книги');
      navigate('/catalog');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Будь ласка, авторизуйтесь');
      navigate('/login');
      return;
    }

    if (quantity > book.stock) {
      toast.error('Недостатньо книг на складі');
      return;
    }

    try {
      await dispatch(addToCartAsync({ bookId: book.id, quantity })).unwrap();
      toast.success(`${quantity} копії додано в кошик!`);
    } catch (error) {
      toast.error(error || 'Помилка при додаванні в кошик');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SkeletonLoader />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Книга не знайдена</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/catalog')}
          className="mb-6 text-orange-600 hover:text-orange-700 font-medium"
        >
          ← Назад до каталогу
        </button>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8 p-8">
            {/* Cover Image */}
            <div className="flex items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg h-96">
              {book.cover_image ? (
                <img
                  src={book.cover_image}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-gray-400 text-8xl">📖</div>
              )}
            </div>

            {/* Book Info */}
            <div>
              <h1 className="text-4xl font-bold mb-2">{book.title}</h1>
              <p className="text-xl text-gray-600 mb-4">Автор: {book.author}</p>

              <div className="border-t border-b py-4 mb-6">
                <p className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent mb-4">{book.price} ₴</p>
                <p className="text-gray-600 mb-2">
                  <span className="font-bold">Категорія:</span> {book.category?.name || book.category}
                </p>
                {book.genre && (
                  <p className="text-gray-600 mb-2">
                    <span className="font-bold">Жанр:</span> {book.genre?.name || book.genre}
                  </p>
                )}
                {book.language && (
                  <p className="text-gray-600 mb-2">
                    <span className="font-bold">Мова:</span> {book.language}
                  </p>
                )}
                <p className="text-gray-600 mb-2">
                  <span className="font-bold">Залишок:</span> {book.stock} копій
                </p>
                {book.published_year && (
                  <p className="text-gray-600 mb-2">
                    <span className="font-bold">Рік видання:</span> {book.published_year}
                  </p>
                )}
                {book.isbn && (
                  <p className="text-gray-600">
                    <span className="font-bold">ISBN:</span> {book.isbn}
                  </p>
                )}
              </div>

              <p className="text-gray-700 mb-8">{book.description}</p>

              {/* Purchase Section */}
              {book.stock > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <label className="font-medium">Кількість:</label>
                    <input
                      type="number"
                      min="1"
                      max={book.stock}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value)))}
                      className="border border-gray-300 rounded px-4 py-2 w-24"
                    />
                  </div>

                  <button
                    onClick={handleAddToCart}
                    className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white py-3 rounded-lg text-lg font-bold transition shadow-md"
                  >
                    Додати в кошик
                  </button>
                </div>
              ) : (
                <p className="text-red-600 font-bold text-lg">Немає в наявності</p>
              )}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <ReviewsSection bookId={book.id} />
      </div>
    </div>
  );
}
