import React, { useEffect, useState } from 'react';
import { useSizzle } from '../SizzleStore';
import { ArrowLeft, Clock, MapPin, Sparkles, CheckCircle, Package, Flame, Smartphone, Search } from 'lucide-react';
import { motion } from 'motion/react';

export const TrackingView: React.FC<{ onBackToMenu: () => void }> = ({ onBackToMenu }) => {
  const { currentOrder, orders, fetchOrders, fetchPublicOrder, authToken } = useSizzle();
  const [searchOrderId, setSearchOrderId] = useState('');
  const [searchError, setSearchError] = useState('');
  const [activeTrackOrder, setActiveTrackOrder] = useState<any>(null);

  useEffect(() => {
    // If there is a current order, track that by default
    if (currentOrder) {
      setActiveTrackOrder(currentOrder);
    } else if (orders.length > 0) {
      // Otherwise list the last customer order
      setActiveTrackOrder(orders[0]);
    }
  }, [currentOrder, orders]);

  // Periodic polling for order status
  useEffect(() => {
    const interval = setInterval(async () => {
      if (authToken) {
        fetchOrders();
      } else if (activeTrackOrder) {
        // Guest tracking: refresh only the specific order
        const updated = await fetchPublicOrder(activeTrackOrder.id);
        if (updated) setActiveTrackOrder(updated);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [authToken, activeTrackOrder]);

  // Update tracking order when orders updates
  useEffect(() => {
    if (activeTrackOrder) {
      const match = orders.find(o => o.id === activeTrackOrder.id);
      if (match) {
        setActiveTrackOrder(match);
      }
    }
  }, [orders]);

  const handleSearchOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    const id = searchOrderId.trim();
    if (!id) return;

    const found = await fetchPublicOrder(id);
    if (found) {
      setActiveTrackOrder(found);
      setSearchOrderId('');
    } else {
      setSearchError('Order ID not found. Please check your receipt.');
    }
  };

  const steps = [
    { name: 'Waiting for Payment', desc: 'Secure pay at register', icon: Smartphone, color: 'text-amber-500', bg: 'bg-amber-100' },
    { name: 'Paid', desc: 'Pre-production queue', icon: CheckCircle, color: 'text-blue-500', bg: 'bg-blue-100' },
    { name: 'In Preparation', desc: 'Grill sizzling with love', icon: Flame, color: 'text-orange-500', bg: 'bg-orange-100' },
    { name: 'Ready for Pickup', desc: 'Hot & fresh at counter', icon: Package, color: 'text-green-500', bg: 'bg-green-100' },
    { name: 'Completed', desc: 'Enjoy your sizzle!', icon: Sparkles, color: 'text-indigo-500', bg: 'bg-indigo-100' },
  ];

  const currentStepIndex = activeTrackOrder
    ? steps.findIndex(st => st.name === activeTrackOrder.status)
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Upper Navigation Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <button
          onClick={onBackToMenu}
          className="flex items-center gap-2 text-gray-600 hover:text-black font-semibold text-sm bg-white border border-gray-100 px-4 py-2.5 rounded-full shadow-sm cursor-pointer transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Order Menu
        </button>

        {/* Order ID Lookup Form */}
        <form onSubmit={handleSearchOrder} className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-grow sm:flex-grow-0">
            <input 
              type="text"
              value={searchOrderId}
              onChange={(e) => setSearchOrderId(e.target.value)}
              placeholder="Track Order ID (e.g. 402)"
              className="bg-white border text-gray-800 border-gray-200 rounded-full px-4 py-2.5 pl-10 text-xs font-bold outline-none focus:border-primary w-full sm:w-64"
            />
            <Search className="absolute left-3.5 top-3.5 text-gray-400 w-4 h-4" />
          </div>
          <button 
            type="submit"
            className="bg-primary hover:bg-black text-white px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-sm"
          >
            Track
          </button>
        </form>
      </div>

      {searchError && (
        <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-bold p-3 rounded-xl mb-6 text-center">
          {searchError}
        </div>
      )}

      {activeTrackOrder ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Status Display Panel */}
          <div className="lg:col-span-8 bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-50 pb-6 mb-6">
              <div>
                <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest font-mono">Real-time status tracking</p>
                <h2 className="text-2xl font-black text-gray-900 mt-1">Order #{activeTrackOrder.id}</h2>
              </div>
              <div className="bg-gray-50 rounded-2xl px-4 py-3 border border-gray-100 flex items-center gap-3">
                <Clock className="w-5 h-5 text-primary animate-pulse" />
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Estimated prep</p>
                  <p className="text-sm font-black text-gray-900">
                    {activeTrackOrder.status === 'Completed' ? 'Picked Up' : `${activeTrackOrder.prepTimeMinutes} mins`}
                  </p>
                </div>
              </div>
            </div>

            {/* Steps Workflow List */}
            <div className="relative pl-8 border-l-2 border-slate-100 ml-4 py-2 flex flex-col gap-8">
              {steps.map((st, i) => {
                const isPassed = i < currentStepIndex;
                const isActive = i === currentStepIndex;
                const isFuture = i > currentStepIndex;
                const StepIcon = st.icon;

                return (
                  <div key={st.name} className="relative flex items-start gap-4">
                    {/* Ring Indicator */}
                    <div className="absolute -left-[41px] top-1 z-10">
                      {isPassed && (
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-white text-[9px] font-bold border-4 border-white shadow">
                          ✓
                        </div>
                      )}
                      {isActive && (
                        <div className="w-5 h-5 rounded-full bg-primary animate-ping absolute opacity-70"></div>
                      )}
                      {isActive && (
                        <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center border-4 border-primary shadow z-10">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
                        </div>
                      )}
                      {isFuture && (
                        <div className="w-5 h-5 rounded-full bg-white border-2 border-gray-200 z-10"></div>
                      )}
                    </div>

                    {/* Step Box Header */}
                    <div className={`flex-grow p-4 rounded-2xl border transition-all ${
                      isActive 
                        ? 'bg-slate-50 border-primary shadow-sm' 
                        : isPassed 
                        ? 'bg-white border-gray-100 opacity-70' 
                        : 'bg-white border-transparent opacity-40'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${st.bg} ${st.color}`}>
                          <StepIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-gray-900">{st.name}</h4>
                          <p className="text-xs text-slate-500 mt-0.5">{st.desc}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sidebar Receipt Panel */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h3 className="font-display font-black text-base text-gray-900 mb-4 pb-3 border-b border-gray-50">
                Order Summary
              </h3>

              <div className="divide-y divide-gray-50 font-sans max-h-60 overflow-y-auto pr-1">
                {activeTrackOrder.items.map((item: any) => (
                  <div key={item.product.id} className="py-3 flex justify-between items-start gap-3">
                    <div className="flex-grow">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-bold text-xs bg-slate-100 px-1.5 py-0.5 rounded text-gray-700">x{item.quantity}</span>
                        <p className="font-bold text-xs text-gray-800">{item.product.name}</p>
                      </div>
                      {item.specialInstructions && (
                        <p className="text-[10px] text-gray-500 italic mt-1 font-mono">
                          ↳ "{item.specialInstructions}"
                        </p>
                      )}
                    </div>
                    <p className="font-bold text-xs text-gray-900">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-50 pt-4 mt-4 flex flex-col gap-2 text-xs">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span className="font-bold">${activeTrackOrder.subtotal?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Tax (8.5%)</span>
                  <span className="font-bold">${activeTrackOrder.tax?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-900 font-extrabold pt-2 border-t border-dashed border-gray-100">
                  <span>Grand Total</span>
                  <span className="text-primary">${activeTrackOrder.total?.toFixed(2)}</span>
                </div>
              </div>

              {activeTrackOrder.customerName && (
                <div className="mt-5 bg-slate-50 rounded-2xl p-4 border border-gray-100 text-[11px] text-gray-600 flex flex-col gap-1.5">
                  <div className="flex justify-between">
                    <span className="font-bold">Customer:</span>
                    <span className="font-extrabold text-gray-900">{activeTrackOrder.customerName}</span>
                  </div>
                  {activeTrackOrder.customerPhone && (
                    <div className="flex justify-between">
                      <span className="font-bold">Phone:</span>
                      <span className="font-bold text-gray-900">{activeTrackOrder.customerPhone}</span>
                    </div>
                  )}
                  {activeTrackOrder.paymentMethod && (
                    <div className="flex justify-between">
                      <span className="font-bold">Paid Via:</span>
                      <span className="font-bold text-gray-900">{activeTrackOrder.paymentMethod}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-primary/5 border border-primary/10 rounded-2xl p-5 text-primary text-center">
              <p className="text-xs font-bold leading-relaxed">
                🍔 Head over to our Flagship Counter in Austin when the indicator lights up green!
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm max-w-md mx-auto">
          <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4 animate-bounce" />
          <h3 className="text-lg font-black text-gray-800">No active tracking order</h3>
          <p className="text-xs text-gray-500 mt-2 leading-relaxed">
            Please place a new self-ordered meal first, or type an active order receipt ID above.
          </p>
        </div>
      )}
    </div>
  );
};
