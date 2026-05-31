import React, { useState, useMemo } from 'react';
import { useSizzle } from '../SizzleStore';
import { Search, DollarSign, CreditCard, CheckCircle2, ShoppingBag, Clock, ArrowRight, User, Phone, Check } from 'lucide-react';
import { motion } from 'motion/react';

export const CashierDashboard: React.FC = () => {
  const { orders, processCashierPayment, updateOrderStatusOnServer } = useSizzle();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [amountReceived, setAmountReceived] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card'>('Card');
  const [successMsg, setSuccessMsg] = useState('');

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = (o.id && o.id.includes(searchQuery)) || 
                          (o.customerName && o.customerName.toLowerCase().includes(searchQuery.toLowerCase()));
      // Cashier only deals with orders waiting for payment
      return matchSearch && o.status === 'Waiting for Payment';
    });
  }, [orders, searchQuery]);

  // Selected order computed properties
  const selectedOrder = useMemo(() => {
    return orders.find(o => o.id === selectedOrderId) || null;
  }, [orders, selectedOrderId]);

  const changeDue = useMemo(() => {
    if (!selectedOrder || !amountReceived || isNaN(Number(amountReceived))) return 0;
    return Math.max(0, Number(amountReceived) - selectedOrder.total);
  }, [selectedOrder, amountReceived]);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    const receivedVal = paymentMethod === 'Cash' ? Number(amountReceived) : selectedOrder.total;
    if (paymentMethod === 'Cash' && receivedVal < selectedOrder.total) {
      alert('Amount received is less than the total price.');
      return;
    }

    try {
      await processCashierPayment(selectedOrder.id, paymentMethod, receivedVal);
      // Automatically advance status to Paid if it was Waiting for Payment
      if (selectedOrder.status === 'Waiting for Payment') {
        await updateOrderStatusOnServer(selectedOrder.id, 'Paid');
      }
      setSuccessMsg('Payment processed successfully! Order status is now Paid.');
      setAmountReceived('');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (e: any) {
      alert(e.message || 'Payment failure');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <span className="text-[10px] text-primary uppercase font-black tracking-widest font-mono">Operations desk panel</span>
          <h1 className="text-3xl font-black text-gray-900 mt-1">Cashier Checkout Point</h1>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-80">
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Order ID or customer name"
            className="w-full bg-white border text-gray-800 border-gray-200 rounded-full px-4 py-2.5 pl-10 text-xs font-bold outline-none focus:border-primary shadow-sm"
          />
          <Search className="absolute left-3.5 top-3.5 text-gray-400 w-4 h-4" />
        </div>
      </div>

      {successMsg && (
        <div className="bg-green-50 border border-green-100 text-green-700 text-xs font-bold p-3 rounded-xl mb-6 text-center animate-pulse">
          🎉 {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Orders list */}
        <div className="lg:col-span-7 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
          <h2 className="font-display font-black text-base text-gray-900 mb-4 pb-3 border-b border-gray-50 flex items-center justify-between">
            <span>Orders Queue</span>
            <span className="text-xs bg-slate-100 px-2.5 py-1 rounded-full text-gray-600 font-bold">
              {filteredOrders.length} active
            </span>
          </h2>

          <div className="divide-y divide-gray-50 max-h-[600px] overflow-y-auto pr-1">
            {filteredOrders.map(o => {
              const statusColors: any = {
                'Waiting for Payment': 'bg-amber-100 text-amber-600',
                'Paid': 'bg-blue-100 text-blue-600',
                'In Preparation': 'bg-orange-100 text-orange-600',
                'Ready for Pickup': 'bg-green-100 text-green-600',
                'Completed': 'bg-gray-100 text-gray-650'
              };

              return (
                <div 
                  key={o.id}
                  onClick={() => { setSelectedOrderId(o.id); setSearchQuery(''); }}
                  className={`p-4 rounded-2xl flex items-center justify-between gap-4 cursor-pointer transition-all my-2 ${
                    selectedOrderId === o.id 
                      ? 'bg-slate-50 border-2 border-primary shadow-inner' 
                      : 'bg-white border border-gray-50 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex-grow">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm text-gray-900">#{o.id}</span>
                      <span className={`text-[10px] px-2 py-0.5 font-bold rounded-full ${statusColors[o.status] || 'bg-slate-100 text-slate-700'}`}>
                        {o.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-2 font-medium">
                      <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {o.customerName || 'Valued Customer'}</span>
                      {o.customerPhone && <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[10px]" /> {o.customerPhone}</span>}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-black text-base text-gray-900">
                      ${typeof o.total === 'number' ? o.total.toFixed(2) : Number(o.total || 0).toFixed(2)}
                    </p>
                    <p className="text-[10px] text-gray-400 uppercase font-mono mt-1 font-bold">
                      {Array.isArray(o.items) ? o.items.reduce((sum, it) => sum + (it.quantity || 0), 0) : 0} items
                    </p>
                  </div>
                </div>
              );
            })}

            {filteredOrders.length === 0 && (
              <div className="text-center py-12 text-sm text-gray-500 font-bold">
                No orders match your inquiry.
              </div>
            )}
          </div>
        </div>

        {/* Right column: Action Panel */}
        <div className="lg:col-span-5">
          {selectedOrder ? (
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col gap-6">
              <div className="border-b border-gray-50 pb-4">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest font-mono">Action controller</span>
                <h3 className="font-display font-black text-lg text-gray-900 mt-1">
                  Order Details #{selectedOrder.id}
                </h3>
              </div>


              {/* Items Summary list */}
              <div className="border-t border-b border-slate-50 py-4 font-sans flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                {Array.isArray(selectedOrder.items) && selectedOrder.items.map((item: any) => (
                  <div key={item.product?.id || Math.random()} className="flex justify-between items-start text-xs text-gray-700">
                    <span className="font-bold text-gray-900">
                      x{item.quantity} {item.product?.name || 'Unknown Product'}
                    </span>
                    <span className="font-bold text-gray-900">
                      ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {selectedOrder.status === 'Waiting for Payment' || !selectedOrder.paymentMethod ? (
                /* Payment form */
                <form onSubmit={handlePay} className="flex flex-col gap-4">
                  <h4 className="text-sm font-black text-gray-800 uppercase tracking-wide">
                    Process checkout Payment
                  </h4>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('Card')}
                      className={`flex-grow flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                        paymentMethod === 'Card' 
                          ? 'bg-slate-900 border-slate-900 text-white' 
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      Slide Terminal Card
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('Cash')}
                      className={`flex-grow flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                        paymentMethod === 'Cash' 
                          ? 'bg-slate-900 border-slate-900 text-white' 
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <DollarSign className="w-4 h-4" />
                      Collect Cash
                    </button>
                  </div>

                  {paymentMethod === 'Cash' && (
                    <div className="flex flex-col gap-1 text-left">
                      <label className="text-xs font-bold text-gray-500">Collected cash value</label>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-gray-400 font-bold">$</span>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={amountReceived}
                          onChange={(e) => setAmountReceived(e.target.value)}
                          placeholder="e.g. 50.00"
                          className="w-full bg-slate-50 border border-slate-200 hover:bg-slate-100 outline-none p-2.5 pl-7 rounded-lg text-xs font-bold font-mono"
                        />
                      </div>
                      {changeDue > 0 && (
                        <p className="text-xs text-green-700 font-black mt-1">
                          ↳ Dispatch change due: <span className="font-mono">${changeDue.toFixed(2)}</span>
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex justify-between items-center text-sm font-extrabold bg-slate-50 rounded-xl p-4 border border-slate-100 mt-2">
                    <span>Grand total price:</span>
                    <span className="text-primary text-lg font-black">${selectedOrder.total.toFixed(2)}</span>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-black uppercase text-xs tracking-wider cursor-pointer shadow-md transition-all active:scale-98"
                  >
                    Confirm & Complete Checkout
                  </button>
                </form>
              ) : (
                <div className="bg-green-50/50 border border-green-100/70 rounded-2xl p-5 text-center flex flex-col items-center gap-2">
                  <Check className="w-8 h-8 text-green-605 bg-green-100 text-green-600 p-1.5 rounded-full" />
                  <p className="text-xs font-black text-green-800">Payment already received</p>
                  <p className="text-[10px] text-slate-500 font-medium">
                    This order was paid with {selectedOrder.paymentMethod} ($
                    {(selectedOrder.amountReceived || selectedOrder.total).toFixed(2)}).
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center shadow-sm text-gray-400">
              <ShoppingBag className="w-10 h-10 mx-auto text-gray-300 mb-2" />
              <p className="text-xs font-black">Select an order from the list to view checkout menu & override status logs.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
