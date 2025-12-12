import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders, cancelOrderAsync } from '../store/ordersSlice';
import axios from '../utils/axios';
import toast from 'react-hot-toast';

export function OrderHistoryPage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const { items: orders, loading } = useSelector((state) => state.orders);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    if (user?.id) {
      loadUserOrders();
    }
  }, [user?.id]);

  const loadUserOrders = async () => {
    try {
      const result = await dispatch(fetchOrders({ userId: user.id })).unwrap();
      console.log('Orders data:', result);
      console.log('First order:', result?.[0]);
      console.log('First order items:', result?.[0]?.items);
    } catch (error) {
      toast.error(error || 'Помилка при завантаженні замовлень');
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Ви впевнені, що хочете скасувати це замовлення?')) {
      return;
    }

    setCancellingId(orderId);
    try {
      await dispatch(cancelOrderAsync(orderId)).unwrap();
      toast.success('Замовлення скасовано');
    } catch (error) {
      toast.error(error || 'Помилка при скасуванні замовлення');
    } finally {
      setCancellingId(null);
    }
  };

  const downloadInvoice = async (orderId) => {
    setDownloadingId(orderId);
    
    try {
      const response = await axios.get(
        `/orders/${orderId}/invoice/`,
        { responseType: 'blob' }
      );
      
      // Create blob URL
      const url = window.URL.createObjectURL(new Blob([response.data]));
      
      // Create invisible link and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Рахунок завантажено!');
    } catch (error) {
      console.error('Invoice download error:', error);
      toast.error(error.response?.data?.error || 'Помилка завантаження рахунку');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCancelOrderOld = async (orderId) => {
    if (!window.confirm('Ви впевнені, що хочете скасувати це замовлення?')) {
      return;
    }

    setCancellingId(orderId);
    try {
      await orderService.cancelOrder(orderId);
      dispatch(cancelOrder(orderId));
      toast.success('Замовлення скасовано!');
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Помилка при скасуванні замовлення';
      toast.error(message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📭</div>
          <h1 className="text-3xl font-bold mb-4">Замовлень не знайдено</h1>
          <p className="text-gray-600">
            Ви ще не оформили замовлень. Розпочніть покупки сьогодні!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Історія замовлень</h1>

        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-lg shadow-md overflow-hidden"
            >
              <div
                onClick={() =>
                  setExpandedOrder(expandedOrder === order.id ? null : order.id)
                }
                className="p-6 cursor-pointer hover:bg-gray-50 transition flex justify-between items-center"
              >
                <div>
                  <h3 className="font-bold text-lg mb-2">Замовлення #{order.id?.slice(0, 8)}</h3>
                  <p className="text-gray-600">
                    Дата: {new Date(order.created_at || order.createdAt).toLocaleDateString('uk-UA')}
                  </p>
                  <p className="text-gray-600">
                    Статус:{' '}
                    <span className={getStatusColor(order.status)}>
                      {getStatusLabel(order.status)}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                    {parseFloat(order.total_price || order.totalPrice || 0).toFixed(2)} ₴
                  </p>
                  <p className="text-gray-500">
                    {(order.items || []).length} товарів
                  </p>
                </div>
              </div>

              {expandedOrder === order.id && (
                <div className="border-t bg-gray-50 p-6">
                  <h4 className="font-bold mb-4">Товари:</h4>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Назва</th>
                        <th className="text-right py-2">Ціна</th>
                        <th className="text-right py-2">Кількість</th>
                        <th className="text-right py-2">Сума</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(order.items || []).map((item, idx) => (
                        <tr key={item.bookId || item.book_id || item.id || idx} className="border-b">
                          <td className="py-2">{item.title || item.book?.title || 'N/A'}</td>
                          <td className="text-right">{parseFloat(item.price || 0).toFixed(2)} ₴</td>
                          <td className="text-right">{item.quantity || 0}</td>
                          <td className="text-right font-bold">
                            {(parseFloat(item.price || 0) * (item.quantity || 0)).toFixed(2)} ₴
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="mt-4 flex justify-between items-center">
                    <div className="flex gap-2">
                      {order.status !== 'completed' && order.status !== 'cancelled' && (
                        <button
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={cancellingId === order.id}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition disabled:opacity-50"
                        >
                          {cancellingId === order.id ? 'Скасування...' : 'Скасувати замовлення'}
                        </button>
                      )}
                      <button
                        onClick={() => downloadInvoice(order.id)}
                        disabled={downloadingId === order.id}
                        className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-lg transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {downloadingId === order.id ? (
                          <>
                            <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Завантаження...
                          </>
                        ) : (
                          <>📄 Завантажити рахунок</>
                        )}
                      </button>
                    </div>
                    <p className="text-lg font-bold">
                      Всього: {parseFloat(order.total_price || order.totalPrice || 0).toFixed(2)} ₴
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getStatusLabel(status) {
  const labels = {
    new: 'Нове',
    processing: 'В обробці',
    completed: 'Виконано',
    cancelled: 'Скасовано',
  };
  return labels[status] || status;
}

function getStatusColor(status) {
  const colors = {
    new: 'text-orange-600 font-bold',
    processing: 'text-yellow-600 font-bold',
    completed: 'text-green-600 font-bold',
    cancelled: 'text-red-600 font-bold',
  };
  return colors[status] || '';
}
