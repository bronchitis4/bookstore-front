import React from 'react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
      <div className="text-center">
        <h1 className="text-8xl font-bold text-gray-800 mb-4">404</h1>
        <h2 className="text-4xl font-bold text-gray-700 mb-4">Сторінка не знайдена</h2>
        <p className="text-xl text-gray-600 mb-8">
          Вибачте, сторінка, яку ви шукаєте, не існує.
        </p>
        <Link
          to="/"
          className="inline-block bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-3 rounded-lg text-lg transition shadow-md"
        >
          На головну
        </Link>
      </div>
    </div>
  );
}
