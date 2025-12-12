import { configureStore } from '@reduxjs/toolkit';
import userReducer from './userSlice';
import cartReducer from './cartSlice';
import booksReducer from './booksSlice';
import ordersReducer from './ordersSlice';
import reviewsReducer from './reviewsSlice';

export const store = configureStore({
  reducer: {
    user: userReducer,
    cart: cartReducer,
    books: booksReducer,
    orders: ordersReducer,
    reviews: reviewsReducer,
  },
});

export default store;
