import React, { useEffect, useState, useMemo } from 'react';
import { useSizzle } from '../SizzleStore';
import { ChefHat, Flame, Bell, Activity, Check, RefreshCw } from 'lucide-react';

export const KitchenDashboard: React.FC = () => {
  const { orders, fetchOrders, updateOrderStatusOnServer, isLoading } = useSizzle();
  const [lastOrderLength, setLastOrderLength] = useState(orders.length);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefreshIntervalMs] = useState(3000); // Poll every 3 seconds for ultimate real-time capability

  // Interval hook for "always live" auto-refresh
  useEffect(() => {
    // Initial fetch
    fetchOrders();

    const interval = setInterval(async () => {
      setIsRefreshing(true);
      await fetchOrders();
      setIsRefreshing(false);
    }, autoRefreshIntervalMs);

    return () => clearInterval(interval);
  }, [fetchOrders, autoRefreshIntervalMs]);

  // Alert kitchen when new order is added
  useEffect(() => {
    const activePaidOrders = orders.filter(o => o.status === 'Paid' || o.status === 'In Preparation').length;
    if (orders.length > lastOrderLength) {
      // New order received!
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.value = 587.33; // D5
          gain.gain.setValueAtTime(0.1, ctx.currentTime);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.35);
        }
      } catch (e) {
        console.warn('Silent kitchen alarm fallback');
      }
    }
    setLastOrderLength(orders.length);
  }, [orders, lastOrderLength]);

  const kitchenQueues = useMemo(() => {
    return {
      incoming: orders.filter(o => o.status === 'Paid'),
      cooking: orders.filter(o => o.status === 'In Preparation'),
      ready: orders.filter(o => o.status === 'Ready for Pickup'),
    };
  }, [orders]);

  const handleUpdateStatus = async (id: string, newStatus: any) => {
    await updateOrderStatusOnServer(id, newStatus);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Upper header controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <span className="text-[10px] text-primary uppercase font-black tracking-widest font-mono flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
            Live Connection Online
          </span>
          <h1 className="text-3xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <ChefHat className="w-8 h-8 text-primary" />
            Kitchen Order Board
          </h1>
        </div>

        {/* Live Indicator Panel */}
        <div className="bg-slate-900 text-white rounded-full px-4 py-2 flex items-center gap-3 border border-slate-800 shadow-lg text-xs font-bold leading-none">
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>Auto-Refreshing Live</span>
          <RefreshCw className={`w-3.5 h-3.5 text-slate-400 ${isRefreshing ? 'animate-spin' : ''}`} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* COLUMN 1: NEW & INCOMING ORDERS */}
        <div className="bg-slate-100 border border-slate-200/60 rounded-[2.5rem] p-5 flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-slate-200/80 pb-3">
            <h3 className="font-display font-black text-sm uppercase tracking-wider text-slate-800 flex items-center gap-2">
              📥 New Incoming
            </h3>
            <span className="bg-amber-100 border border-amber-200 text-amber-700 font-extrabold text-xs px-2.5 py-0.5 rounded-full font-mono">
              {kitchenQueues.incoming.length}
            </span>
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto max-h-[600px] pr-1">
            {kitchenQueues.incoming.map(o => (
              <div key={o.id} className="bg-white border border-slate-200/70 shadow-sm rounded-3xl p-5 flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="font-black text-lg text-slate-900">#{o.id}</span>
                  <span className="text-[10px] text-slate-400 font-mono font-black">{o.createdAt ? new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                </div>

                <div className="text-xs font-bold text-slate-700 font-mono">
                  Order for: <span className="text-slate-950 font-black uppercase text-xs">{o.customerName || 'Guest'}</span>
                </div>

                {/* Items */}
                <div className="divide-y divide-slate-100 py-1 bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                  {o.items.map((item, idx) => (
                    <div key={idx} className="py-2 text-xs">
                      <div className="flex justify-between font-black text-slate-900">
                        <span>x{item.quantity} {item.product.name}</span>
                      </div>
                      {item.specialInstructions && (
                        <p className="text-[10px] text-red-500 font-bold italic mt-1 bg-red-50 px-2 py-0.5 rounded border border-red-100/30">
                          ↳ "{item.specialInstructions}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleUpdateStatus(o.id, 'In Preparation')}
                  className="w-full bg-slate-900 hover:bg-black text-white py-3 rounded-2xl text-xs font-bold tracking-wider uppercase transition-all shadow-sm active:scale-98 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Flame className="w-4 h-4 text-orange-400 animate-bounce" />
                  Sizzle & Cook
                </button>
              </div>
            ))}

            {kitchenQueues.incoming.length === 0 && (
              <div className="text-center py-16 text-slate-400 text-xs font-bold border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                🍽️ Empty counter. No incoming orders.
              </div>
            )}
          </div>
        </div>

        {/* COLUMN 2: COOKING QUEUE */}
        <div className="bg-orange-50/20 border border-orange-200/30 rounded-[2.5rem] p-5 flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-orange-205 pb-3">
            <h3 className="font-display font-black text-sm uppercase tracking-wider text-orange-850 flex items-center gap-2">
              🔥 Sizzling & Cooking
            </h3>
            <span className="bg-orange-100 border border-orange-200 text-orange-700 font-extrabold text-xs px-2.5 py-0.5 rounded-full font-mono">
              {kitchenQueues.cooking.length}
            </span>
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto max-h-[600px] pr-1">
            {kitchenQueues.cooking.map(o => (
              <div key={o.id} className="bg-white border border-orange-100 shadow-sm rounded-3xl p-5 flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="font-black text-lg text-slate-900">#{o.id}</span>
                  <span className="text-orange-500 text-[10px] uppercase font-mono font-black animate-pulse">On Grill</span>
                </div>

                <div className="text-xs font-bold text-slate-705">
                  Order for: <span className="text-slate-950 font-black uppercase">{o.customerName || 'Guest'}</span>
                </div>

                <div className="divide-y divide-slate-100 py-1 bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                  {o.items.map((item, idx) => (
                    <div key={idx} className="py-2 text-xs">
                      <div className="flex justify-between font-black text-slate-900">
                        <span>x{item.quantity} {item.product.name}</span>
                      </div>
                      {item.specialInstructions && (
                        <p className="text-[10px] text-red-500 font-bold italic mt-1 bg-red-50 px-2 py-0.5 rounded border border-red-100/35">
                          ↳ "{item.specialInstructions}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleUpdateStatus(o.id, 'Ready for Pickup')}
                  className="w-full bg-orange-505 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-2xl text-xs font-bold tracking-wider uppercase transition-all shadow-sm active:scale-98 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Bell className="w-4 h-4 text-white" />
                  Call at Counter
                </button>
              </div>
            ))}

            {kitchenQueues.cooking.length === 0 && (
              <div className="text-center py-16 text-slate-400 text-xs font-bold border-2 border-dashed border-orange-100/50 rounded-3xl bg-slate-50/20">
                🍳 Grills are quiet. Get ready to sizzle!
              </div>
            )}
          </div>
        </div>

        {/* COLUMN 3: READY FOR PICKUP */}
        <div className="bg-emerald-50/10 border border-emerald-200/20 rounded-[2.5rem] p-5 flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-emerald-205 pb-3">
            <h3 className="font-display font-black text-sm uppercase tracking-wider text-emerald-850 flex items-center gap-2">
              ✅ Ready for Pickup
            </h3>
            <span className="bg-emerald-100 border border-emerald-200 text-emerald-700 font-extrabold text-xs px-2.5 py-0.5 rounded-full font-mono">
              {kitchenQueues.ready.length}
            </span>
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto max-h-[600px] pr-1">
            {kitchenQueues.ready.map(o => (
              <div key={o.id} className="bg-white border border-emerald-100 shadow-sm rounded-3xl p-5 flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="font-black text-lg text-slate-900">#{o.id}</span>
                  <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full font-black animate-bounce uppercase font-mono">Counter</span>
                </div>

                <div className="text-xs font-bold text-slate-700 font-mono">
                  Order for: <span className="text-slate-950 font-black uppercase text-xs">{o.customerName || 'Guest'}</span>
                </div>

                <div className="divide-y divide-slate-50 py-1 bg-slate-50/50 rounded-2xl p-3.5 border border-slate-100">
                  {o.items.map((item, idx) => (
                    <div key={idx} className="py-1.5 text-xs text-slate-600 font-medium">
                      x{item.quantity} {item.product.name}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleUpdateStatus(o.id, 'Completed')}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-2xl text-xs font-bold tracking-wider uppercase transition-all shadow-sm active:scale-98 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Delivered / Handed Over
                </button>
              </div>
            ))}

            {kitchenQueues.ready.length === 0 && (
              <div className="text-center py-16 text-slate-400 text-xs font-bold border-2 border-dashed border-emerald-100/30 rounded-3xl bg-slate-50/10">
                📦 No orders waiting at the hand-over counter.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
