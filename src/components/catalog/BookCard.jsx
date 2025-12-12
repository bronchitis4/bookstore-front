import React from 'react';
import { useDispatch } from 'react-redux';
import { addToCartAsync } from '../../store/cartSlice';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export function BookCard({ book, onDelete = null, onEdit = null }) {
  const dispatch = useDispatch();

  const handleAddToCart = async () => {
    try {
      await dispatch(addToCartAsync({ bookId: book.id, quantity: 1 })).unwrap();
      toast.success('Книга додана в кошик!');
    } catch (error) {
      toast.error(error || 'Помилка при додаванні в кошик');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition overflow-hidden">
      <div className="relative h-48 bg-gray-200 flex items-center justify-center">
        {book.cover_image ? (
          <img
            src={book.cover_image}
            alt={book.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-gray-400 text-4xl">📖</div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-lg mb-2 truncate">{book.title}</h3>
        <p className="text-gray-600 text-sm mb-2">{book.author}</p>
        <p className="text-gray-500 text-sm mb-3 line-clamp-2">{book.description}</p>

        <div className="flex justify-between items-center mb-3">
          <span className="text-xl font-bold bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">{book.price} ₴</span>
          <span className="text-sm text-gray-500">Залишок: {book.stock}</span>
        </div>

        <div className="flex gap-2">
          <Link
            to={`/book/${book.id}`}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-center py-2 rounded transition"
          >
            Детальні
          </Link>
          {onEdit && (
            <button
              onClick={() => onEdit(book.id)}
              className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded transition"
            >
              Редагувати
            </button>
          )}
          {onDelete ? (
            <button
              onClick={() => onDelete(book.id)}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded transition"
            >
              Видалити
            </button>
          ) : (
            <button
              onClick={handleAddToCart}
              disabled={book.stock <= 0}
              className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {book.stock > 0 ? 'В кошик' : 'Немає'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
