import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setFilters } from '../../store/booksSlice';

export function SearchBar() {
  const dispatch = useDispatch();
  const [search, setSearch] = useState('');

  // Пошук по вводу з затримкою (debounce)
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(setFilters({ search }));
    }, 500); // 500мс затримка

    return () => clearTimeout(timer);
  }, [search, dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setFilters({ search }));
  };

  return (
    <form onSubmit={handleSearch} className="mb-8">
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Шукайте книгу за назвою чи автором..."
            className="w-full border-2 border-amber-200 rounded-xl px-5 py-3 pl-12 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-200 transition-all bg-white shadow-sm"
          />
          <svg className="w-5 h-5 text-amber-500 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <button
          type="submit"
          className="px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl transition-all font-medium shadow-md hover:shadow-lg"
        >
          Пошук
        </button>
      </div>
    </form>
  );
}
