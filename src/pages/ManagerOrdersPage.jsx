import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders, updateOrderStatusAsync } from '../store/ordersSlice';
import axios from '../utils/axios';
import toast from 'react-hot-toast';
import { Spinner } from '../components/common/Loaders';

export function ManagerOrdersPage() {
  const dispatch = useDispatch();
  const { items: orders, loading, statusFilter } = useSelector((state) => state.orders);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const result = await dispatch(fetchOrders()).unwrap();
      console.log('Manager orders data:', result);
      console.log('First order:', result?.[0]);
      console.log('First order items:', result?.[0]?.items);
      console.log('First order full_name:', result?.[0]?.full_name);
      console.log('First order address:', {
        line1: result?.[0]?.address_line1,
        line2: result?.[0]?.address_line2,
        city: result?.[0]?.city,
        state: result?.[0]?.state,
        postal_code: result?.[0]?.postal_code,
        country: result?.[0]?.country
      });
    } catch (error) {
      toast.error(error || 'Помилка при завантаженні замовлень');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await dispatch(updateOrderStatusAsync({ id: orderId, status: newStatus })).unwrap();
      toast.success('Статус замовлення оновлено!');
    } catch (error) {
      toast.error(error || 'Помилка при оновленні статусу');
    } finally {
      setUpdatingId(null);
    }
  };

  const downloadInvoice = async (orderId) => {
    setDownloadingId(orderId);
    
    try {
      const response = await axios.get(
        `/orders/${orderId}/invoice/`,
        { responseType: 'blob' }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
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

  const filteredOrders = selectedStatus === 'all'
    ? orders
    : orders.filter((o) => o.status === selectedStatus);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Управління замовленнями</h1>

        {/* Filter */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-lg font-bold mb-4">Фільтр за статусом</h2>
          <div className="flex gap-4 flex-wrap">
            <button
              onClick={() => setSelectedStatus('all')}
              className={`px-4 py-2 rounded-lg transition shadow-sm ${
                selectedStatus === 'all'
                  ? 'bg-orange-500 text-white'
                  : 'bg-white hover:bg-amber-50 border border-amber-200'
              }`}
            >
              Все ({orders.length})
            </button>
            <button
              onClick={() => setSelectedStatus('new')}
              className={`px-4 py-2 rounded-lg transition shadow-sm ${
                selectedStatus === 'new'
                  ? 'bg-orange-500 text-white'
                  : 'bg-white hover:bg-amber-50 border border-amber-200'
              }`}
            >
              Нові ({orders.filter((o) => o.status === 'new').length})
            </button>
            <button
              onClick={() => setSelectedStatus('processing')}
              className={`px-4 py-2 rounded-lg transition shadow-sm ${
                selectedStatus === 'processing'
                  ? 'bg-orange-500 text-white'
                  : 'bg-white hover:bg-amber-50 border border-amber-200'
              }`}
            >
              В обробці ({orders.filter((o) => o.status === 'processing').length})
            </button>
            <button
              onClick={() => setSelectedStatus('completed')}
              className={`px-4 py-2 rounded-lg transition shadow-sm ${
                selectedStatus === 'completed'
                  ? 'bg-orange-500 text-white'
                  : 'bg-white hover:bg-amber-50 border border-amber-200'
              }`}
            >
              Виконано ({orders.filter((o) => o.status === 'completed').length})
            </button>
          </div>
        </div>

        {/* Orders Table */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <p className="text-gray-500 text-lg">Замовлення не знайдені</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div
                  onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                  className="p-6 cursor-pointer hover:bg-gray-50 transition"
                >
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center">
                    <div>
                      <p className="text-sm text-gray-500">ID замовлення</p>
                      <p className="font-mono text-sm font-bold">#{order.id?.slice(0, 8)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Дата</p>
                      <p className="font-medium">{new Date(order.created_at || order.createdAt).toLocaleDateString('uk-UA')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Клієнт</p>
                      <p className="font-medium">{order.user_details?.name || order.address?.full_name || order.full_name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Товарів</p>
                      <p className="font-medium">{(order.items || []).length} шт.</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Сума</p>
                      <p className="font-bold text-lg bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                        {parseFloat(order.total_price || order.totalPrice || 0).toFixed(2)} ₴
                      </p>
                    </div>
                    <div>
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${getStatusBgColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                  </div>
                </div>

                {expandedOrder === order.id && (
                  <div className="border-t bg-gray-50 p-6">
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <h4 className="font-bold mb-3 text-orange-700">👤 Інформація про користувача</h4>
                        <div className="space-y-2 text-sm mb-4">
                          <p><span className="font-medium">Ім'я:</span> {order.user_details?.name || 'N/A'}</p>
                          <p><span className="font-medium">Email:</span> {order.user_details?.email || 'N/A'}</p>
                          <p><span className="font-medium">Роль:</span> {order.user_details?.role || 'N/A'}</p>
                        </div>
                        <h4 className="font-bold mb-3 text-orange-700">📦 Адреса доставки</h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-medium">ПІБ:</span> {order.address?.full_name || order.full_name}</p>
                          <p><span className="font-medium">Телефон:</span> {order.address?.phone || order.phone}</p>
                          <p><span className="font-medium">Адреса:</span></p>
                          <p className="ml-4">{order.address?.address_line1 || order.address_line1}</p>
                          {(order.address?.address_line2 || order.address_line2) && (
                            <p className="ml-4">{order.address?.address_line2 || order.address_line2}</p>
                          )}
                          <p className="ml-4">
                            {order.address?.city || order.city}, {order.address?.state || order.state} {order.address?.postal_code || order.postal_code}
                          </p>
                          <p className="ml-4">{order.address?.country || order.country}</p>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-bold mb-3 text-orange-700">⚙️ Управління замовленням</h4>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium mb-1">Змінити статус:</label>
                            <select
                              value={order.status}
                              onChange={(e) => handleStatusChange(order.id, e.target.value)}
                              disabled={updatingId === order.id}
                              className="w-full border border-gray-300 rounded px-3 py-2 disabled:opacity-50"
                            >
                              <option value="new">Нове</option>
                              <option value="processing">В обробці</option>
                              <option value="completed">Виконано</option>
                              <option value="cancelled">Скасовано</option>
                            </select>
                          </div>
                          <button
                            onClick={() => downloadInvoice(order.id)}
                            disabled={downloadingId === order.id}
                            className="w-full px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-lg transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
                      </div>
                    </div>

                    <h4 className="font-bold mb-4 text-orange-700">📚 Товари в замовленні:</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b bg-amber-50">
                            <th className="text-left py-2 px-3">Назва книги</th>
                            <th className="text-right py-2 px-3">Ціна</th>
                            <th className="text-right py-2 px-3">Кількість</th>
                            <th className="text-right py-2 px-3">Сума</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(order.items || []).map((item, idx) => (
                            <tr key={item.bookId || item.book_id || item.id || idx} className="border-b">
                              <td className="py-2 px-3">{item.title || item.book?.title || 'N/A'}</td>
                              <td className="text-right py-2 px-3">{parseFloat(item.price || 0).toFixed(2)} ₴</td>
                              <td className="text-right py-2 px-3">{item.quantity || 0}</td>
                              <td className="text-right font-bold py-2 px-3">
                                {(parseFloat(item.price || 0) * (item.quantity || 0)).toFixed(2)} ₴
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="font-bold bg-amber-50">
                            <td colSpan="3" className="text-right py-3 px-3">ВСЬОГО:</td>
                            <td className="text-right py-3 px-3 text-lg">
                              {parseFloat(order.total_price || order.totalPrice || 0).toFixed(2)} ₴
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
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

function getStatusBgColor(status) {
  const colors = {
    new: 'bg-orange-100 text-orange-800',
    processing: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };
  return colors[status] || '';
}
