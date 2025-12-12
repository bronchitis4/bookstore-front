import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

export function HomePage() {
  const user = useSelector((state) => state.user.user);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-amber-100 via-orange-100 to-amber-50 py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
            Ласкаво просимо до Bookstore 📚
          </h1>
          <p className="text-xl mb-8 text-gray-700">
            Знайдіть найкращі книги зі всього світу в одному місці
          </p>
          <Link
            to="/catalog"
            className="inline-block bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-3 rounded-lg text-lg transition shadow-md"
          >
            Перейти до каталогу
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 max-w-7xl mx-auto px-4 py-16 rounded-lg shadow-lg">
        <h2 className="text-3xl font-bold mb-12 text-center bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">Наші переваги</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-lg shadow-md text-center border border-amber-200">
            <div className="text-4xl mb-4">🚚</div>
            <h3 className="text-xl font-bold mb-2 text-orange-700">Швидка доставка</h3>
            <p className="text-gray-600">
              Доставляємо замовлення по всій країні за 2-3 дні
            </p>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-6 rounded-lg shadow-md text-center border border-orange-200">
            <div className="text-4xl mb-4">📖</div>
            <h3 className="text-xl font-bold mb-2 text-orange-700">Великий вибір</h3>
            <p className="text-gray-600">
              Тисячі книг від класики до сучасних бестселерів
            </p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-lg shadow-md text-center border border-amber-200">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-xl font-bold mb-2 text-orange-700">Низькі ціни</h3>
            <p className="text-gray-600">
              Найкращі ціни з гарантією найменш дорожого товару
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-orange-100 via-amber-100 to-orange-50 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {!user ? (
            <>
              <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">Почніть сьогодні</h2>
              <p className="text-lg text-gray-600 mb-8">
                Зареєструйтесь та отримайте доступ до екслюзивних пропозицій
              </p>
              <Link
                to="/register"
                className="inline-block bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-3 rounded-lg text-lg transition shadow-md"
              >
                Реєстрація
              </Link>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                Ласкаво просимо, {user.name}! 👋
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Продовжуйте покупки та відкривайте нові книги
              </p>
              <Link
                to="/catalog"
                className="inline-block bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-3 rounded-lg text-lg transition shadow-md"
              >
                До каталогу
              </Link>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
