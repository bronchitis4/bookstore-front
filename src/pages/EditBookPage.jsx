import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { createBookAsync, updateBookAsync, fetchBookById } from '../store/booksSlice';
import toast from 'react-hot-toast';
import { Spinner } from '../components/common/Loaders';
import axiosInstance from '../utils/axios';

export function EditBookPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const isNew = id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    price: '',
    category: '', // UUID категорії
    genre: '', // UUID жанру
    language: 'Ukrainian',
    stock: '',
    published_year: new Date().getFullYear(),
    isbn: '',
    cover_image: '',
  });

  const loadCategories = async () => {
    try {
      console.log('Loading categories from /categories/...');
      const response = await axiosInstance.get('/categories/');
      console.log('Categories response:', response.data);
      // API повертає paginated response з results
      const categoriesData = response.data.results || response.data;
      setCategories(categoriesData);
      if (categoriesData.length > 0 && isNew) {
        setFormData(prev => ({ ...prev, category: categoriesData[0].id }));
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
      console.error('Error response:', error.response?.data);
    }
  };

  const loadBook = async () => {
    try {
      const data = await dispatch(fetchBookById(id)).unwrap();
      setFormData({
        title: data.title || '',
        author: data.author || '',
        description: data.description || '',
        price: data.price || '',
        category: data.category?.id || data.category || 1,
        stock: data.stock || '',
        published_year: data.published_year || new Date().getFullYear(),
        isbn: data.isbn || '',
        cover_image: data.cover_image || '',
      });
    } catch (error) {
      toast.error(error || 'Помилка при завантаженні книги');
      navigate('/admin/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
    if (!isNew) {
      loadBook();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.author || !formData.price || !formData.stock) {
      toast.error('Заповніть усі обов\'язкові поля');
      return;
    }

    setSaving(true);
    try {
      // Дані вже в правильному форматі (category = UUID)
      // bookService.createBook автоматично конвертує category -> category_id
      const cleanData = {
        title: formData.title,
        author: formData.author,
        description: formData.description || '',
        price: parseFloat(formData.price),
        category: formData.category, // UUID категорії
        genre: formData.genre || null, // UUID жанру або null
        language: formData.language || 'Ukrainian',
        stock: parseInt(formData.stock),
        published_year: parseInt(formData.published_year),
        isbn: formData.isbn || '',
        cover_image: formData.cover_image || '',
      };

      if (isNew) {
        await dispatch(createBookAsync(cleanData)).unwrap();
        toast.success('Книга створена!');
      } else {
        await dispatch(updateBookAsync({ id, bookData: cleanData })).unwrap();
        toast.success('Книга оновлена!');
      }
      navigate('/admin/dashboard');
    } catch (error) {
      toast.error(error || 'Помилка при збереженні книги');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // Якщо категорії ще не завантажились, показуємо loader
  if (categories.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/admin/dashboard')}
          className="mb-6 text-orange-600 hover:text-orange-700 font-medium"
        >
          ← Назад до панелі
        </button>

        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold mb-8">
            {isNew ? 'Додати нову книгу' : 'Редагувати книгу'}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Назва *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Назва книги"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Автор *
                </label>
                <input
                  type="text"
                  name="author"
                  value={formData.author}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ім'я автора"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Ціна (₴) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Кількість на складі *
                </label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                  min="0"
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Категорія
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Рік видання
                </label>
                <input
                  type="number"
                  name="published_year"
                  value={formData.published_year}
                  onChange={handleChange}
                  min="1900"
                  max={new Date().getFullYear()}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  ISBN
                </label>
                <input
                  type="text"
                  name="isbn"
                  value={formData.isbn}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="978-3-16-148410-0"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  URL обложки
                </label>
                <input
                  type="url"
                  name="cover_image"
                  value={formData.cover_image}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://..."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Опис
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="6"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Опис книги..."
              ></textarea>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white py-3 rounded-lg font-bold transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-md"
              >
                {saving && <Spinner />}
                {saving ? 'Збереження...' : isNew ? 'Створити' : 'Зберегти'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/dashboard')}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-3 rounded-lg font-bold transition"
              >
                Скасувати
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
