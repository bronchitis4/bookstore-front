import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setFilters } from '../../store/booksSlice';
import bookService from '../../services/bookService';

export function Filters({ filters = {} }) {
  const dispatch = useDispatch();
  const [category, setCategory] = useState(filters.category || '');
  const [genre, setGenre] = useState(filters.genre || '');
  const [language, setLanguage] = useState(filters.language || '');
  const [minPrice, setMinPrice] = useState(filters.minPrice || 0);
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice || 1000);
  const [minYear, setMinYear] = useState(filters.minYear || 1800);
  const [maxYear, setMaxYear] = useState(filters.maxYear || new Date().getFullYear());
  
  const [categories, setCategories] = useState([]);
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    loadCategories();
    loadGenres();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await bookService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const loadGenres = async () => {
    try {
      const data = await bookService.getGenres();
      setGenres(data);
    } catch (error) {
      console.error('Failed to load genres:', error);
    }
  };

  const handleApplyFilters = () => {
    dispatch(
      setFilters({
        category: category || undefined,
        genre: genre || undefined,
        language: language || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        minYear: minYear || undefined,
        maxYear: maxYear || undefined,
      })
    );
  };

  const handleReset = () => {
    setCategory('');
    setGenre('');
    setLanguage('');
    setMinPrice(0);
    setMaxPrice(1000);
    setMinYear(1800);
    setMaxYear(new Date().getFullYear());
    dispatch(setFilters({}));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-bold mb-4">Фільтри</h3>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Категорія</label>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            dispatch(setFilters({ ...filters, category: e.target.value || undefined }));
          }}
          className="w-full border border-gray-300 rounded px-3 py-2"
        >
          <option value="">Все</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Жанр</label>
        <select
          value={genre}
          onChange={(e) => {
            setGenre(e.target.value);
            dispatch(setFilters({ ...filters, genre: e.target.value || undefined }));
          }}
          className="w-full border border-gray-300 rounded px-3 py-2"
        >
          <option value="">Всі жанри</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Мова</label>
        <select
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            dispatch(setFilters({ ...filters, language: e.target.value || undefined }));
          }}
          className="w-full border border-gray-300 rounded px-3 py-2"
        >
          <option value="">Всі мови</option>
          {['Ukrainian', 'English', 'Russian', 'German', 'French', 'Spanish'].map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Ціна: {minPrice} ₴ - {maxPrice} ₴
        </label>
        <input
          type="range"
          min="0"
          max="1000"
          value={minPrice}
          onChange={(e) => {
            setMinPrice(Number(e.target.value));
          }}
          onMouseUp={() => dispatch(setFilters({ ...filters, minPrice, maxPrice }))}
          onTouchEnd={() => dispatch(setFilters({ ...filters, minPrice, maxPrice }))}
          className="w-full mb-2"
        />
        <input
          type="range"
          min="0"
          max="1000"
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
          }}
          onMouseUp={() => dispatch(setFilters({ ...filters, minPrice, maxPrice }))}
          onTouchEnd={() => dispatch(setFilters({ ...filters, minPrice, maxPrice }))}
          className="w-full"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Рік видання: {minYear} - {maxYear}
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            min="1800"
            max={new Date().getFullYear()}
            value={minYear}
            onChange={(e) => setMinYear(Number(e.target.value))}
            onBlur={() => dispatch(setFilters({ ...filters, minYear, maxYear }))}
            className="w-1/2 border border-gray-300 rounded px-3 py-2"
          />
          <input
            type="number"
            min="1800"
            max={new Date().getFullYear()}
            value={maxYear}
            onChange={(e) => setMaxYear(Number(e.target.value))}
            onBlur={() => dispatch(setFilters({ ...filters, minYear, maxYear }))}
            className="w-1/2 border border-gray-300 rounded px-3 py-2"
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleApplyFilters}
          className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white py-2 rounded-lg transition shadow-md font-medium"
        >
          Застосувати
        </button>
        <button
          onClick={handleReset}
          className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded transition"
        >
          Скинути
        </button>
      </div>
    </div>
  );
}
