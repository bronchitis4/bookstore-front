import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/userSlice';

export function Navbar() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const cart = useSelector((state) => state.cart.items);
  const cartCount = cart.length;

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <nav className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border-b-2 border-amber-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-3">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-white p-2 rounded-lg shadow-md group-hover:shadow-lg transition-all">
              <img 
                src="/images/logo.jpg" 
                alt="SP Bookstore" 
                className="h-12 w-12 object-cover rounded"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-amber-900 tracking-tight">SP Bookstore</span>
              <span className="text-xs text-amber-700">Твій світ книг</span>
            </div>
          </Link>

          <div className="flex gap-8 items-center">
            <Link to="/catalog" className="text-amber-900 hover:text-orange-600 font-medium transition-colors relative group">
              Каталог
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-orange-500 group-hover:w-full transition-all"></span>
            </Link>

            {user?.role === 'admin' && (
              <Link to="/admin/dashboard" className="text-amber-900 hover:text-orange-600 font-medium transition-colors relative group">
                Адміністрація
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-orange-500 group-hover:w-full transition-all"></span>
              </Link>
            )}

            {user?.role === 'manager' && (
              <Link to="/manager/orders" className="text-amber-900 hover:text-orange-600 font-medium transition-colors relative group">
                Замовлення
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-orange-500 group-hover:w-full transition-all"></span>
              </Link>
            )}

            {user && user.role === 'customer' && (
              <Link to="/cart" className="relative group">
                <div className="flex items-center gap-2 text-amber-900 hover:text-orange-600 font-medium transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Кошик
                  {cartCount > 0 && (
                    <span className="bg-orange-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </div>
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-2 text-amber-900 hover:text-orange-600 font-medium transition-colors">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-bold text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  {user.name}
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-white border-2 border-amber-300 text-amber-900 rounded-lg hover:bg-amber-100 font-medium transition-all shadow-sm hover:shadow"
                >
                  Вийти
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="px-4 py-2 text-amber-900 hover:text-orange-600 font-medium transition-colors">
                  Увійти
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-lg hover:from-orange-600 hover:to-amber-600 font-medium transition-all shadow-md hover:shadow-lg"
                >
                  Реєстрація
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
