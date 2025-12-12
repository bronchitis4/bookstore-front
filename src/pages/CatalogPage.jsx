import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBooks } from '../store/booksSlice';
import { BookList } from '../components/catalog/BookList';
import { SearchBar } from '../components/catalog/SearchBar';
import { Filters } from '../components/catalog/Filters';
import toast from 'react-hot-toast';

export function CatalogPage() {
  const dispatch = useDispatch();
  const { items, loading, filters, sort, sortOrder, currentPage, itemsPerPage, total } =
    useSelector((state) => state.books);

  const [sortBy, setSortBy] = useState(sort);
  const [orderBy, setOrderBy] = useState(sortOrder);
  const [allBooks, setAllBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerTarget = useRef(null);

  // Reset when filters change
  useEffect(() => {
    setAllBooks([]);
    setPage(1);
    setHasMore(true);
  }, [filters, sortBy, orderBy]);

  // Load books
  useEffect(() => {
    loadBooks();
  }, [filters, sortBy, orderBy, page]);

  const loadBooks = async () => {
    if (!hasMore && page > 1) return;

    try {
      const params = {
        page: page,
        pageSize: itemsPerPage,
        ordering: orderBy === 'asc' ? sortBy : `-${sortBy}`,
        ...(filters.search && { search: filters.search }),
        ...(filters.category && { category: filters.category }),
        ...(filters.genre && { genre: filters.genre }),
        ...(filters.language && { language: filters.language }),
        ...(filters.minPrice && { minPrice: filters.minPrice }),
        ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
        ...(filters.minYear && { minYear: filters.minYear }),
        ...(filters.maxYear && { maxYear: filters.maxYear }),
      };

      const result = await dispatch(fetchBooks(params)).unwrap();
      
      if (page === 1) {
        setAllBooks(result.results || []);
      } else {
        setAllBooks(prev => [...prev, ...(result.results || [])]);
      }

      setHasMore((result.results || []).length === itemsPerPage);
    } catch (error) {
      toast.error(error || 'Помилка при завантаженні книг');
    }
  };

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setPage(prev => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [hasMore, loading]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-amber-900 mb-2">Каталог книг</h1>
          <p className="text-amber-700">Знайдіть свою наступну улюблену книгу</p>
        </div>

        <SearchBar />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters */}
          <div>
            <Filters filters={filters} />

            {/* Sort */}
            <div className="bg-white p-6 rounded-lg shadow-md mt-6">
              <h3 className="text-lg font-bold mb-4">Сортування</h3>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  За чим сортувати
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                >
                  <option value="title">Назва</option>
                  <option value="price">Ціна</option>
                  <option value="createdAt">Новизна</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Порядок
                </label>
                <select
                  value={orderBy}
                  onChange={(e) => setOrderBy(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                >
                  <option value="asc">За зростанням</option>
                  <option value="desc">За спаданням</option>
                </select>
              </div>
            </div>
          </div>

          {/* Books Grid */}
          <div className="lg:col-span-3">
            <BookList books={allBooks} loading={loading && page === 1} />

            {/* Infinite Scroll Trigger */}
            {hasMore && (
              <div ref={observerTarget} className="flex justify-center py-8">
                {loading && (
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                )}
              </div>
            )}

            {!hasMore && allBooks.length > 0 && (
              <div className="text-center py-8 text-gray-600">
                Більше книг немає
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
