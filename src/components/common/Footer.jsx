import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-orange-900 via-amber-900 to-orange-800 text-amber-100 py-8 mt-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-amber-50 font-bold mb-4">Про нас</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="hover:text-amber-50 transition">
                  Про компанію
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-amber-50 transition">
                  Контакти
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-amber-50 font-bold mb-4">Меню</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/catalog" className="hover:text-amber-50 transition">
                  Каталог
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-amber-50 transition">
                  Новинки
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-amber-50 font-bold mb-4">Служба</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="hover:text-amber-50 transition">
                  Допомога
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-amber-50 transition">
                  Доставка
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-amber-50 font-bold mb-4">Контакти</h3>
            <p>Email: info@bookstore.com</p>
            <p>Телефон: +38 (000) 000-00-00</p>
          </div>
        </div>

        <div className="border-t border-amber-700 pt-8 text-center">
          <p>© {currentYear} Bookstore. Всі права захищені.</p>
        </div>
      </div>
    </footer>
  );
}
