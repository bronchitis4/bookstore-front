import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginAsync } from '../store/userSlice';
import toast from 'react-hot-toast';
import { Spinner } from '../components/common/Loaders';

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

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
      await dispatch(loginAsync(formData)).unwrap();
      toast.success('Вхід успішний!');
      navigate('/');
    } catch (error) {
      toast.error(error || 'Помилка при вході');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Вхід</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="ваша@пошта.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Пароль
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white py-2 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-md font-medium"
          >
            {loading && <Spinner />}
            {loading ? 'Вхід...' : 'Вхід'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Немаєте аккаунту?{' '}
            <Link to="/register" className="text-orange-600 hover:text-orange-700 font-medium">
              Реєструйтесь
            </Link>
          </p>
        </div>

        {/* Demo credentials */}
        <div className="mt-6 p-4 bg-amber-50 rounded-lg text-sm border border-amber-200">
          <p className="font-bold mb-2">Демо облікові дані:</p>
          <p>Покупець: customer@test.com / password</p>
          <p>Менеджер: manager@test.com / password</p>
          <p>Адмін: admin@test.com / password</p>
        </div>
      </div>
    </div>
  );
}
