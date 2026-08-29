import React, { useState } from 'react';
import {
  Search,
  Download,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  RotateCcw,
  Phone,
  MapPin,
  Calendar,
  AlertCircle,
  X,
  MessageCircle,
} from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { updateOrderStatus, exportOrdersToCSV } from '../services/orders';

interface OrdersManagerProps {
  orders: Order[];
  onOrderUpdated: () => void;
}

export const OrdersManager: React.FC<OrdersManagerProps> = ({ orders, onOrderUpdated }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    // Status filter
    if (statusFilter !== 'ALL' && order.orderStatus !== statusFilter) {
      return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNum = order.orderNumber?.toLowerCase().includes(q);
      const matchName = order.customer?.name?.toLowerCase().includes(q);
      const matchPhone = order.customer?.phone?.includes(q);
      const matchCity = order.customer?.city?.toLowerCase().includes(q);
      return matchNum || matchName || matchPhone || matchCity;
    }

    return true;
  });

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingStatus(true);
    try {
      await updateOrderStatus(orderId, newStatus, statusNote || `Status changed to ${newStatus}`);
      setStatusNote('');
      onOrderUpdated();

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: newStatus } : null));
      }
    } catch (e) {
      console.error('Status change error:', e);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const statusList: { label: string; value: string; count: number }[] = [
    { label: 'All Orders', value: 'ALL', count: orders.length },
    { label: 'Pending', value: 'PENDING', count: orders.filter((o) => o.orderStatus === 'PENDING').length },
    { label: 'Confirmed', value: 'CONFIRMED', count: orders.filter((o) => o.orderStatus === 'CONFIRMED').length },
    { label: 'Processing', value: 'PROCESSING', count: orders.filter((o) => o.orderStatus === 'PROCESSING').length },
    { label: 'Shipped', value: 'SHIPPED', count: orders.filter((o) => o.orderStatus === 'SHIPPED').length },
    { label: 'Delivered', value: 'DELIVERED', count: orders.filter((o) => o.orderStatus === 'DELIVERED').length },
    { label: 'Cancelled', value: 'CANCELLED', count: orders.filter((o) => o.orderStatus === 'CANCELLED').length },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Orders Management</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review incoming orders, verify customers, update dispatch stages, and export reports
          </p>
        </div>

        <button
          onClick={() => exportOrdersToCSV(filteredOrders)}
          disabled={filteredOrders.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-all border border-slate-200 shadow-xs cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4 text-[#008236]" />
          <span>Export CSV ({filteredOrders.length})</span>
        </button>
      </div>

      {/* Status Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {statusList.map((st) => (
          <button
            key={st.value}
            onClick={() => setStatusFilter(st.value)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === st.value
                ? 'bg-[#008236] text-white shadow-sm shadow-[#008236]/20'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <span>{st.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                statusFilter === st.value ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {st.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by order number (e.g. CELL-2026...), customer name, phone, or city..."
          className="bg-transparent border-none text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none w-full font-medium"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
          >
            Clear
          </button>
        )}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="py-16 text-center text-slate-500 text-xs sm:text-sm">
            No orders found matching the filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead className="bg-slate-50/50 border-b border-slate-200">
                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <th className="p-4 pl-6">Order ID & Date</th>
                  <th className="p-4">Customer Info</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-100 font-medium">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/40 transition-colors">
                    {/* Order ID & Date */}
                    <td className="p-4 pl-6">
                      <div className="font-mono font-bold text-slate-900 text-xs">{order.orderNumber}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString()}{' '}
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="p-4">
                      <div className="font-bold text-slate-900 text-xs sm:text-sm">{order.customer?.name}</div>
                      <div className="text-[11px] text-[#008236] flex items-center gap-1 mt-0.5 font-mono">
                        <Phone className="w-3 h-3 shrink-0" />
                        <span>{order.customer?.phone}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-xs mt-0.5">
                        {order.customer?.address}
                      </div>
                    </td>

                    {/* Items */}
                    <td className="p-4">
                      <div className="space-y-1">
                        {order.items?.map((it, idx) => (
                          <div key={idx} className="text-[11px] text-slate-600">
                            <span className="font-semibold text-slate-900">{it.productName}</span> ({it.size}) × {it.quantity}
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Total & Delivery */}
                    <td className="p-4">
                      <div className="font-bold text-slate-900 text-sm">৳{order.total}</div>
                      <div className="text-[10px] text-slate-400">
                        {order.shipping === 0 ? 'Free Shipping' : `৳${order.shipping} Delivery`}
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="p-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          order.orderStatus === 'CONFIRMED' || order.orderStatus === 'DELIVERED'
                            ? 'bg-[#008236]/15 text-[#008236]'
                            : order.orderStatus === 'CANCELLED'
                            ? 'bg-rose-100 text-rose-700'
                            : order.orderStatus === 'PROCESSING' || order.orderStatus === 'SHIPPED'
                            ? 'bg-[#008236]/15 text-[#008236]'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-4 pr-6 text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-[#008236] hover:text-white text-slate-700 text-xs font-semibold transition-all cursor-pointer border border-slate-200 hover:border-[#008236]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details & Status Updater Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl relative my-8 space-y-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-semibold text-slate-500">Order Inspection</span>
                <h3 className="font-mono text-lg sm:text-xl font-bold text-slate-900">
                  {selectedOrder.orderNumber}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Status Changers */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-semibold text-slate-600 block">
                Update Order Status (Current:{' '}
                <span className="text-[#008236] font-bold">{selectedOrder.orderStatus}</span>):
              </span>
              <div className="flex flex-wrap gap-2">
                {(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as OrderStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      disabled={updatingStatus || selectedOrder.orderStatus === st}
                      onClick={() => handleStatusChange(selectedOrder.id, st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        selectedOrder.orderStatus === st
                          ? 'bg-[#008236] text-white shadow-xs'
                          : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                      } disabled:opacity-50`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Customer Snapshot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50/50 p-4 rounded-xl border border-slate-200">
              <div className="space-y-1.5">
                <span className="font-bold text-slate-400 block uppercase tracking-wider text-[10px]">
                  Customer Details
                </span>
                <div className="font-bold text-sm text-slate-900">{selectedOrder.customer?.name}</div>
                <div className="text-[#008236] font-mono font-semibold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  <a href={`tel:${selectedOrder.customer?.phone}`}>{selectedOrder.customer?.phone}</a>
                </div>
                <div className="text-slate-600 flex items-start gap-1.5 pt-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-0.5" />
                  <span>{selectedOrder.customer?.address}</span>
                </div>
                {selectedOrder.customer?.note && (
                  <div className="text-amber-700 text-[11px] pt-1">
                    Note: "{selectedOrder.customer?.note}"
                  </div>
                )}
              </div>

              <div className="space-y-1.5 border-t sm:border-t-0 sm:border-l border-slate-200 pt-3 sm:pt-0 sm:pl-4">
                <span className="font-bold text-slate-400 block uppercase tracking-wider text-[10px]">
                  Payment & Dispatch
                </span>
                <div className="text-slate-600">
                  Method: <span className="font-semibold text-slate-900">{selectedOrder.paymentMethod}</span>
                </div>
                <div className="text-slate-600">
                  Delivery Area: <span className="font-semibold text-slate-900">{selectedOrder.customer?.city}</span>
                </div>
                <div className="pt-2">
                  <a
                    href={`https://wa.me/${selectedOrder.customer?.phone?.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#008236] hover:bg-[#006e2e] text-white text-xs font-semibold shadow-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Contact</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Items table */}
            <div>
              <span className="text-xs font-semibold text-slate-700 block mb-2">Order Line Items:</span>
              <div className="divide-y divide-slate-100 bg-slate-50/50 rounded-xl border border-slate-200 overflow-hidden text-xs">
                {selectedOrder.items?.map((it, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">{it.productName}</div>
                      <div className="text-[11px] text-slate-500">
                        Size: <span className="font-semibold text-slate-800">{it.size}</span> | Qty: {it.quantity} × ৳{it.unitPrice}
                      </div>
                    </div>
                    <span className="font-bold text-slate-900">৳{it.subtotal}</span>
                  </div>
                ))}
                <div className="p-3 bg-slate-100/60 flex justify-between font-semibold text-slate-600">
                  <span>Delivery Charge:</span>
                  <span>{selectedOrder.shipping === 0 ? 'Free (৳0)' : `৳${selectedOrder.shipping}`}</span>
                </div>
                <div className="p-3 bg-white flex justify-between font-bold text-sm text-slate-900 border-t border-slate-200">
                  <span>Grand Total:</span>
                  <span className="text-[#008236]">৳{selectedOrder.total}</span>
                </div>
              </div>
            </div>

            {/* Status History */}
            {selectedOrder.statusHistory && selectedOrder.statusHistory.length > 0 && (
              <div>
                <span className="text-xs font-semibold text-slate-700 block mb-2">Audit History:</span>
                <div className="space-y-1.5 text-[11px] text-slate-600">
                  {selectedOrder.statusHistory.map((hist, idx) => (
                    <div key={idx} className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                      <span>• {hist.status}: {hist.note || 'Updated'}</span>
                      <span className="text-slate-400 font-mono">
                        {new Date(hist.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
