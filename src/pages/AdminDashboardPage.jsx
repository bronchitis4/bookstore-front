import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBooks, deleteBookAsync } from '../store/booksSlice';
import { BookList } from '../components/catalog/BookList';
import toast from 'react-hot-toast';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items: books, loading } = useSelector((state) => state.books);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    try {
      await dispatch(fetchBooks({ pageSize: 100 })).unwrap();
    } catch (error) {
      toast.error(error || 'Помилка при завантаженні книг');
    }
  };

  const handleDelete = async (bookId) => {
    try {
      await dispatch(deleteBookAsync(bookId)).unwrap();
      toast.success('Книга видалена!');
      setShowDeleteConfirm(null);
    } catch (error) {
      toast.error(error || 'Помилка при видаленні книги');
    }
  };

  const handleEdit = (bookId) => {
    navigate(`/admin/book/${bookId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Адміністративна панель</h1>
          <button
            onClick={() => navigate('/admin/book/new')}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-bold transition"
          >
            + Додати нову книгу
          </button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-600 text-sm font-bold mb-2">Всього книг</h3>
            <p className="text-4xl font-bold text-orange-600">{books.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-600 text-sm font-bold mb-2">Всього категорій</h3>
            <p className="text-4xl font-bold text-green-600">
              {new Set(books.map((b) => b.category)).size}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-600 text-sm font-bold mb-2">Загальна вартість</h3>
            <p className="text-4xl font-bold text-purple-600">
              {books.reduce((sum, b) => sum + b.price * b.stock, 0).toFixed(0)} ₴
            </p>
          </div>
        </div>

        {/* Books List */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-6">Каталог книг</h2>
          <BookList
            books={books}
            loading={loading}
            onEdit={handleEdit}
            onDelete={(id) => setShowDeleteConfirm(id)}
          />
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-lg max-w-md">
              <h3 className="text-2xl font-bold mb-4">Підтвердіть видалення</h3>
              <p className="text-gray-600 mb-6">
                Ви впевнені, що хочете видалити цю книгу? Цю операцію не можна скасувати.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => handleDelete(showDeleteConfirm)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded transition"
                >
                  Видалити
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded transition"
                >
                  Скасувати
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
