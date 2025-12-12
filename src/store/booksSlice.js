import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import bookService from '../services/bookService';
import favoritesService from '../services/favoritesService';

// Async thunks
export const fetchBooks = createAsyncThunk(
  'books/fetchBooks',
  async (filters, { rejectWithValue }) => {
    try {
      const data = await bookService.getBooks(filters);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch books');
    }
  }
);

export const fetchBookById = createAsyncThunk(
  'books/fetchBookById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await bookService.getBookById(id);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch book');
    }
  }
);

export const createBookAsync = createAsyncThunk(
  'books/createBook',
  async (bookData, { rejectWithValue }) => {
    try {
      const data = await bookService.createBook(bookData);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to create book');
    }
  }
);

export const updateBookAsync = createAsyncThunk(
  'books/updateBook',
  async ({ id, bookData }, { rejectWithValue }) => {
    try {
      const data = await bookService.updateBook(id, bookData);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update book');
    }
  }
);

export const deleteBookAsync = createAsyncThunk(
  'books/deleteBook',
  async (id, { rejectWithValue }) => {
    try {
      await bookService.deleteBook(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete book');
    }
  }
);

export const fetchFavorites = createAsyncThunk(
  'books/fetchFavorites',
  async (_, { rejectWithValue }) => {
    try {
      const data = await favoritesService.getFavorites();
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch favorites');
    }
  }
);

export const addToFavoritesAsync = createAsyncThunk(
  'books/addToFavorites',
  async (bookId, { rejectWithValue }) => {
    try {
      const data = await favoritesService.addToFavorites(bookId);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to add to favorites');
    }
  }
);

export const removeFromFavoritesAsync = createAsyncThunk(
  'books/removeFromFavorites',
  async (bookId, { rejectWithValue }) => {
    try {
      await favoritesService.removeFromFavorites(bookId);
      return bookId;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to remove from favorites');
    }
  }
);

const initialState = {
  items: [],
  currentBook: null,
  favorites: [],
  loading: false,
  error: null,
  total: 0,
  filters: {
    category: '',
    genre: '',
    language: '',
    minPrice: 0,
    maxPrice: 1000,
    minYear: 1800,
    maxYear: new Date().getFullYear(),
    search: '',
  },
  sort: 'title',
  sortOrder: 'asc',
  currentPage: 1,
  itemsPerPage: 12,
};

const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.currentPage = 1;
    },
    setSort: (state, action) => {
      state.sort = action.payload.sort;
      state.sortOrder = action.payload.order || 'asc';
      state.currentPage = 1;
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
      state.sort = 'title';
      state.sortOrder = 'asc';
      state.currentPage = 1;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch books
      .addCase(fetchBooks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.results || [];
        state.total = action.payload.count || 0;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch book by ID
      .addCase(fetchBookById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBookById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBook = action.payload;
      })
      .addCase(fetchBookById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Create book
      .addCase(createBookAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBookAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
        state.total += 1;
      })
      .addCase(createBookAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Update book
      .addCase(updateBookAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBookAsync.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex((book) => book.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentBook?.id === action.payload.id) {
          state.currentBook = action.payload;
        }
      })
      .addCase(updateBookAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Delete book
      .addCase(deleteBookAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBookAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((book) => book.id !== action.payload);
        state.total -= 1;
      })
      .addCase(deleteBookAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch favorites
      .addCase(fetchFavorites.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.loading = false;
        state.favorites = action.payload.map(fav => fav.book.id);
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Add to favorites
      .addCase(addToFavoritesAsync.pending, (state) => {
        state.loading = true;
      })
      .addCase(addToFavoritesAsync.fulfilled, (state, action) => {
        state.loading = false;
        if (!state.favorites.includes(action.payload.book.id)) {
          state.favorites.push(action.payload.book.id);
        }
      })
      .addCase(addToFavoritesAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Remove from favorites
      .addCase(removeFromFavoritesAsync.pending, (state) => {
        state.loading = true;
      })
      .addCase(removeFromFavoritesAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.favorites = state.favorites.filter((id) => id !== action.payload);
      })
      .addCase(removeFromFavoritesAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setLoading,
  setError,
  setFilters,
  setSort,
  setCurrentPage,
  clearFilters,
  clearError,
} = booksSlice.actions;

export default booksSlice.reducer;
