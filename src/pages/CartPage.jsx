import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, clearCartAsync, removeFromCartAsync, updateCartItemAsync } from '../store/cartSlice';
import { createOrderAsync } from '../store/ordersSlice';
import toast from 'react-hot-toast';
import { Spinner } from '../components/common/Loaders';

export function CartPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items: cartItems, total, loading: cartLoading } = useSelector((state) => state.cart);
  const user = useSelector((state) => state.user.user);
  const [loading, setLoading] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [addressData, setAddressData] = useState({
    full_name: user?.name || '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'Ukraine',
  });

  useEffect(() => {
    if (user) {
      dispatch(fetchCart());
    }
  }, [dispatch, user]);

  const handleUpdateQuantity = async (bookId, quantity) => {
    if (quantity < 1) return;
    try {
      await dispatch(updateCartItemAsync({ bookId, quantity })).unwrap();
    } catch (error) {
      toast.error(error || 'Помилка при оновленні кількості');
    }
  };

  const handleRemoveItem = async (bookId) => {
    try {
      await dispatch(removeFromCartAsync(bookId)).unwrap();
      toast.success('Товар видалено з кошика');
    } catch (error) {
      toast.error(error || 'Помилка при видаленні товару');
    }
  };

  const handleClearCart = async () => {
    try {
      await dispatch(clearCartAsync()).unwrap();
      toast.success('Кошик очищено');
    } catch (error) {
      toast.error(error || 'Помилка при очищенні кошика');
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      toast.error('Будь ласка, авторизуйтесь');
      navigate('/login');
      return;
    }

    if (cartItems.length === 0) {
      toast.error('Кошик пустий');
      return;
    }

    setShowCheckoutForm(true);
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddressData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    // Валідація
    if (!addressData.full_name || !addressData.phone || !addressData.address_line1 || !addressData.city || !addressData.postal_code) {
      toast.error("Заповніть всі обов'язкові поля");
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        items: cartItems.map(item => ({
          book_id: item.book.id,
          quantity: item.quantity,
        })),
        address: addressData,
      };

      await dispatch(createOrderAsync(orderData)).unwrap();
      await dispatch(clearCartAsync()).unwrap();
      toast.success('Замовлення успішно оформлено!');
      navigate('/profile/orders');
    } catch (error) {
      toast.error(error || 'Помилка при оформленні замовлення');
    } finally {
      setLoading(false);
    }
  };

  if (cartLoading && cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h1 className="text-3xl font-bold mb-4">Кошик пустий</h1>
          <p className="text-gray-600 mb-8">
            Додайте книги до кошика для оформлення замовлення
          </p>
          <button
            onClick={() => navigate('/catalog')}
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-3 rounded-lg transition shadow-md font-medium"
          >
            До каталогу
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Кошик покупок</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-lg shadow-md p-6 flex gap-4"
              >
                <div className="w-20 h-32 bg-gray-200 rounded flex items-center justify-center flex-shrink-0">
                  {item.book?.cover_image ? (
                    <img
                      src={item.book.cover_image}
                      alt={item.book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-3xl">📖</div>
                  )}
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-bold">{item.book?.title}</h3>
                  <p className="text-gray-600">{item.book?.author}</p>
                  <p className="bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent font-bold">{item.book?.price} ₴</p>

                  <div className="mt-4 flex items-center gap-2">
                    <label>Кількість:</label>
                    <input
                      type="number"
                      min="1"
                      max={item.book?.stock || 999}
                      value={item.quantity}
                      onChange={(e) => handleUpdateQuantity(item.book.id, parseInt(e.target.value))}
                      className="border border-gray-300 rounded px-2 py-1 w-16"
                    />
                    <button
                      onClick={() => handleRemoveItem(item.book.id)}
                      className="ml-auto text-red-600 hover:text-red-700 font-bold"
                    >
                      Видалити
                    </button>
                  </div>
                </div>

                <div className="text-right font-bold text-lg">
                  {item.subtotal} ₴
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-white rounded-lg shadow-md p-6 h-fit">
            <h2 className="text-2xl font-bold mb-4">Замовлення</h2>

            <div className="space-y-2 mb-6 pb-6 border-b">
              <div className="flex justify-between">
                <span>Сумма товарів:</span>
                <span className="font-bold">{total} ₴</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Доставка:</span>
                <span>Безкоштовна</span>
              </div>
            </div>

            <div className="flex justify-between text-xl font-bold mb-6">
              <span>Всього:</span>
              <span className="bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent font-bold">{total} ₴</span>
            </div>

            {!showCheckoutForm ? (
              <>
                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white py-3 rounded-lg font-bold transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-md"
                >
                  {loading && <Spinner />}
                  Оформити замовлення
                </button>

                <button
                  onClick={() => navigate('/catalog')}
                  className="w-full mt-4 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg transition"
                >
                  Продовжити покупки
                </button>

                <button
                  onClick={handleClearCart}
                  className="w-full mt-2 bg-red-100 hover:bg-red-200 text-red-700 py-2 rounded-lg transition"
                >
                  Очистити кошик
                </button>
              </>
            ) : (
              <div className="space-y-4">
                <h3 className="font-bold text-lg">Адреса доставки</h3>
                <form onSubmit={handleSubmitOrder} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Повне ім'я *</label>
                    <input
                      type="text"
                      name="full_name"
                      value={addressData.full_name}
                      onChange={handleAddressChange}
                      required
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Телефон *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={addressData.phone}
                      onChange={handleAddressChange}
                      required
                      placeholder="+380..."
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Адреса *</label>
                    <input
                      type="text"
                      name="address_line1"
                      value={addressData.address_line1}
                      onChange={handleAddressChange}
                      required
                      placeholder="вул. Хрещатик, 1"
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Адреса 2</label>
                    <input
                      type="text"
                      name="address_line2"
                      value={addressData.address_line2}
                      onChange={handleAddressChange}
                      placeholder="кв. 10"
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Місто *</label>
                      <input
                        type="text"
                        name="city"
                        value={addressData.city}
                        onChange={handleAddressChange}
                        required
                        className="w-full border rounded px-3 py-2"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Область</label>
                      <input
                        type="text"
                        name="state"
                        value={addressData.state}
                        onChange={handleAddressChange}
                        className="w-full border rounded px-3 py-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Поштовий індекс *</label>
                    <input
                      type="text"
                      name="postal_code"
                      value={addressData.postal_code}
                      onChange={handleAddressChange}
                      required
                      className="w-full border rounded px-3 py-2"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-bold transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading && <Spinner />}
                    {loading ? 'Оформлення...' : 'Підтвердити замовлення'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCheckoutForm(false)}
                    className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg transition"
                  >
                    Назад до кошика
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
