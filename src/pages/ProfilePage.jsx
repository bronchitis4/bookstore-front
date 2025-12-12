import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateProfileAsync } from '../store/userSlice';
import toast from 'react-hot-toast';
import { Spinner } from '../components/common/Loaders';

export function ProfilePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await dispatch(updateProfileAsync(formData)).unwrap();
      toast.success('Профіль оновлено!');
      setEditMode(false);
    } catch (error) {
      toast.error(error || 'Помилка при оновленні профілю');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Мій профіль</h1>

        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Особисті дані</h2>
            {!editMode && (
              <button
                onClick={() => setEditMode(true)}
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2 rounded-lg transition shadow-md font-medium"
              >
                Редагувати
              </button>
            )}
          </div>

          {editMode ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ім'я
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded transition disabled:opacity-50 flex items-center gap-2"
                >
                  {loading && <Spinner />}
                  {loading ? 'Збереження...' : 'Зберегти'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditMode(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded transition"
                >
                  Скасувати
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Ім'я</label>
                <p className="text-lg">{user.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <p className="text-lg">{user.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Роль</label>
                <p className="text-lg capitalize">{getRoleLabel(user.role)}</p>
              </div>
            </div>
          )}
        </div>

        {/* User Info Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold mb-4">📦 Замовлення</h3>
            <p className="text-gray-600 mb-4">Переглядайте та керуйте своїми замовленнями</p>
            <button
              onClick={() => navigate('/profile/orders')}
              className="text-orange-500 hover:text-orange-600 font-bold transition"
            >
              Перейти до замовлень →
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold mb-4">🛒 Кошик</h3>
            <p className="text-gray-600 mb-4">Переглядайте та редагуйте товари в кошику</p>
            <button
              onClick={() => navigate('/cart')}
              className="text-orange-500 hover:text-orange-600 font-bold transition"
            >
              Перейти до кошика →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function getRoleLabel(role) {
  const labels = {
    customer: 'Покупець',
    manager: 'Менеджер',
    admin: 'Адміністратор',
  };
  return labels[role] || role;
}
