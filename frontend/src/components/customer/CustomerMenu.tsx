import React, { useState, useMemo } from 'react';
import { useSizzle } from '../SizzleStore';
import { Product } from '../../types';
import { Search, ShoppingBag, Plus, Minus, ArrowLeft, ArrowRight, User, CircleAlert, Globe, CircleUser, HelpCircle, X, Edit2, ChevronRight, MapPin, Gift, Sparkles, Ticket, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CustomerMenu: React.FC<{ onNavigateToTrack: () => void }> = ({ onNavigateToTrack }) => {
  const { products, categories, cart, addToCart, removeFromCart, updateCartQuantity, updateCartInstructions, submitOrder, currentOrder, coupons, locations, bundles, addBundleToCart } = useSizzle();

  const [selectedCategory, setSelectedCategory] = useState<string>('burgers');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Modal special instructions & quantity states
  const [modalInstructions, setModalInstructions] = useState<string>('');
  const [modalQuantity, setModalQuantity] = useState<number>(1);

  // Checkout states
  const [isCheckoutMode, setIsCheckoutMode] = useState<boolean>(false);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [checkoutError, setCheckoutError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Navigation for deals and locations
  const [activeHeaderTab, setActiveHeaderTab] = useState<'menu' | 'deals' | 'locations'>('menu');

  // Deals states
  const [promoInput, setPromoInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountPercent: number } | null>(null);
  const [promoError, setPromoError] = useState<string>('');

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = p.category_id === selectedCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch && p.active;
    });
  }, [products, selectedCategory, searchQuery]);

  // Cart helper computations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  }, [cart]);

  // Cart helper computations with promo discount
  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    return Number((cartSubtotal * (appliedPromo.discountPercent / 100)).toFixed(2));
  }, [cartSubtotal, appliedPromo]);

  const discountedSubtotal = useMemo(() => {
    return Math.max(0, cartSubtotal - discountAmount);
  }, [cartSubtotal, discountAmount]);

  const cartTotalItems = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const cartTax = useMemo(() => {
    return Number((discountedSubtotal * 0.085).toFixed(2));
  }, [discountedSubtotal]);

  const cartTotalAmount = useMemo(() => {
    return Number((discountedSubtotal + cartTax).toFixed(2));
  }, [discountedSubtotal, cartTax]);

  const handleOpenProduct = (product: Product) => {
    if (product.stock <= 0) return; // Ignore sold out
    setSelectedProduct(product);
    setModalQuantity(1);
    setModalInstructions('');
  };

  const handleModalAdd = () => {
    if (selectedProduct) {
      addToCart(selectedProduct, modalQuantity, modalInstructions);
      setSelectedProduct(null);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');
    setIsSubmitting(true);

    try {
      if (cart.length === 0) {
        throw new Error('Your cart is empty.');
      }
      if (!customerName.trim()) {
        throw new Error('Please enter a customer name for the order.');
      }
      if (!customerPhone.trim()) {
        throw new Error('Please enter your phone number so we can notify you when your order is ready.');
      }
      const order = await submitOrder(customerName, customerPhone);
      setIsCheckoutMode(false);
      setCustomerName('');
      setCustomerPhone('');
      onNavigateToTrack();
    } catch (err: any) {
      setCheckoutError(err.message || 'Failed to complete order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Promo code execution logic
  const handleApplyPromoCode = (codeToApply?: string) => {
    const targetCode = (codeToApply || promoInput).trim().toUpperCase();
    setPromoError('');

    if (!targetCode) {
      setPromoError('Please enter a valid coupon code.');
      return;
    }

    const foundCoupon = coupons?.find(c => c.code === targetCode);
    if (foundCoupon) {
      setAppliedPromo({ code: foundCoupon.code, discountPercent: foundCoupon.discountPercent });
      setPromoInput('');
    } else {
      const displayCodes = coupons && coupons.length > 0
        ? coupons.map(c => c.code).slice(0, 3).join(' or ')
        : 'SNAPYUM30 or SIZZLE50';
      setPromoError(`Invalid coupon code. Try ${displayCodes}!`);
    }
  };

  // Add Combo / Bundle to Cart
  const handleAddDealBundleToCart = (bundleName: string, productIds: string[]) => {
    let count = 0;
    productIds.forEach(id => {
      const prod = products.find(p => p.id === id);
      if (prod && prod.stock > 0) {
        addToCart(prod, 1, `Combo Special - Part of ${bundleName}`);
        count++;
      }
    });

    if (count > 0) {
      setActiveHeaderTab('menu');
      // Set promo discount automatically when bundle added to make it truly a "deal"
      setAppliedPromo({ code: 'BUNDLE_DEAL_20', discountPercent: 20 });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      {/* Transactional top header */}
      <header className="fixed top-0 left-0 w-full z-45 flex justify-between items-center px-6 md:px-12 h-20 bg-white border-b border-slate-200 shadow-sm">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-red-600 rounded-xl flex items-center justify-center shadow-lg transform -rotate-3 select-none pointer-events-none">
              <span className="text-white font-black text-2xl font-display">S</span>
            </div>
            <h1 className="text-xl font-black tracking-tight text-slate-850 font-display">
              SIZZLE<span className="text-red-650 text-red-650 text-red-600">&amp;SNAP</span> KIOSK
            </h1>
          </div>
          <nav className="flex gap-4 md:gap-8 items-center font-display text-xs md:text-sm">
            <button
              onClick={() => {
                setActiveHeaderTab('menu');
                setIsCheckoutMode(false);
              }}
              className={`cursor-pointer pb-1 transition-all outline-none uppercase tracking-wider font-extrabold ${activeHeaderTab === 'menu' && !isCheckoutMode
                  ? 'border-b-2 border-red-600 text-red-600'
                  : 'text-slate-500 hover:text-red-600'
                }`}
            >
              Menu
            </button>
            <button
              onClick={() => {
                setActiveHeaderTab('deals');
                setIsCheckoutMode(false);
              }}
              className={`cursor-pointer pb-1 transition-all outline-none uppercase tracking-wider font-extrabold ${activeHeaderTab === 'deals'
                  ? 'border-b-2 border-red-600 text-red-600'
                  : 'text-slate-500 hover:text-red-600'
                }`}
            >
              Deals
            </button>
            <button
              onClick={() => {
                setActiveHeaderTab('locations');
                setIsCheckoutMode(false);
              }}
              className={`cursor-pointer pb-1 transition-all outline-none uppercase tracking-wider font-extrabold ${activeHeaderTab === 'locations'
                  ? 'border-b-2 border-red-600 text-red-600'
                  : 'text-slate-500 hover:text-red-600'
                }`}
            >
              Locations
            </button>
            <button
              onClick={() => onNavigateToTrack()}
              className="cursor-pointer pb-1 transition-all outline-none uppercase tracking-wider font-extrabold text-slate-500 hover:text-red-600 flex items-center gap-1.5"
            >
              <Smartphone className="w-4 h-4" />
              Track Order
            </button>
          </nav>
        </div>

        {/* Quick Search on Top (Desktop Hidden/Shown) */}
        {!isCheckoutMode && (
          <div className="flex-1 max-w-md mx-6 hidden lg:block">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search menu..."
                className="w-full pl-12 pr-4 py-3 bg-slate-50 rounded-xl border border-slate-200 shadow-sm focus:ring-2 focus:ring-yellow-400 focus:bg-white focus:outline-none transition-all text-sm text-slate-800"
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-4">
          <button className="text-secondary hover:text-primary p-2 transition-colors">
            <Globe className="w-5 h-5" />
          </button>
          <button className="text-secondary hover:text-primary p-2 transition-colors">
            <CircleUser className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main split viewport workspace */}
      <div className="flex-1 flex w-full max-w-[1440px] mx-auto pt-20 pb-20 md:pb-6 relative px-4 md:px-12 gap-8 items-start animate-fade-in">

        {activeHeaderTab === 'deals' ? (
          /* --- DEALS & COUPONS SUBVIEW --- */
          <div className="w-full py-6">
            <div className="bg-gradient-to-r from-red-600 to-amber-500 rounded-3xl p-8 mb-8 text-white relative overflow-hidden shadow-xl">
              <div className="absolute right-0 top-0 bottom-0 opacity-10 select-none pointer-events-none hidden md:flex items-center justify-center">
                <span className="material-symbols-outlined text-[12rem] font-bold">local_fire_department</span>
              </div>
              <div className="relative z-10 max-w-xl">
                <div className="inline-flex items-center gap-2 bg-white/20 text-white text-xs uppercase font-black px-3.5 py-1.5 rounded-full mb-4 backdrop-blur-md">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-350" />
                  <span>Kiosk Secret Codes</span>
                </div>
                <h2 className="font-display font-black text-3xl md:text-5xl leading-tight tracking-tight uppercase">
                  Sizzling Deals <span className="text-yellow-300 font-extrabold">&amp;</span> Promo Codes
                </h2>
                <p className="text-sm md:text-base text-red-50 mt-2 font-medium">
                  Boost your order! Type a promo coupon code or activate the pre-packaged bundle meal boxes directly into your tray.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Side: Entering coupons and preset cards */}
              <div className="col-span-1 lg:col-span-7 flex flex-col gap-6">

                {/* Coupon input form card */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-6 flex flex-col gap-4">
                  <div>
                    <h3 className="font-display font-black text-slate-800 text-lg uppercase tracking-wide flex items-center gap-2">
                      <Ticket className="w-5 h-5 text-red-650" />
                      <span>Enter Promo Coupon Code</span>
                    </h3>
                    <p className="text-slate-450 text-xs mt-1">Codes will deduct discounts from your checkout bill total.</p>
                  </div>

                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="e.g. SNAPYUM30"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 uppercase font-mono font-bold text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all placeholder:normal-case placeholder:font-sans placeholder:font-normal"
                    />
                    <button
                      onClick={() => handleApplyPromoCode()}
                      className="bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-extrabold px-6 py-3 rounded-xl uppercase tracking-wider text-xs border-2 border-slate-950/5 shadow-sm transition-all cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>

                  {promoError && (
                    <div className="bg-red-50 text-slate-800 text-xs font-bold p-3 rounded-xl mt-1">
                      ⚠️ {promoError}
                    </div>
                  )}

                  {appliedPromo && (
                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs font-bold p-3.5 rounded-xl flex items-center justify-between animate-fade-in mt-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                        <span>Promo Code <strong className="font-mono bg-emerald-100 px-1.5 py-0.5 rounded text-emerald-900">{appliedPromo.code}</strong> Applied! ({appliedPromo.discountPercent}% OFF checkout bill)</span>
                      </div>
                      <button
                        onClick={() => setAppliedPromo(null)}
                        className="text-slate-500 hover:text-red-600 font-black uppercase text-[10px] tracking-wider hover:underline cursor-pointer ml-4"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* Preset coupon code list cards */}
                <h3 className="font-display font-black text-slate-850 text-xl uppercase mt-2 px-1">
                  Available Coupon Codes
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {coupons && coupons.length > 0 ? (
                    coupons.map((coupon) => (
                      <div key={coupon.code} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <span className="bg-red-50 text-red-650 text-[10px] font-black uppercase px-2 py-1 rounded">{coupon.discountPercent}% Save Code</span>
                            <span className="font-mono text-xs font-bold text-slate-455">Reusable</span>
                          </div>
                          <h4 className="font-mono font-black text-xl text-slate-850 mt-2">{coupon.code}</h4>
                          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                            Enjoy a {coupon.discountPercent}% discount on your entire order! Applied instantly at checkout.
                          </p>
                        </div>
                        <button
                          onClick={() => handleApplyPromoCode(coupon.code)}
                          className="w-full bg-slate-100 hover:bg-yellow-400 hover:text-slate-900 text-slate-700 font-extrabold text-xs py-2.5 rounded-lg border border-transparent transition-all cursor-pointer"
                        >
                          Use Coupon Code
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <p className="text-slate-500 text-sm font-medium">No special coupons available right now. Check back later!</p>
                    </div>
                  )}
                </div>

              </div>

              {/* Right Side: Quick Bundle Meal selections */}
              <div className="col-span-1 lg:col-span-5 flex flex-col gap-6">
                <div className="bg-slate-50 border border-slate-200 rounded-[2rem] p-6 shadow-sm">
                  <h3 className="font-display font-black text-slate-850 text-lg uppercase tracking-wide mb-4">
                    🔥 Premium Bundle Deals
                  </h3>

                  <div className="flex flex-col gap-4">
                    {bundles && bundles.length > 0 ? (
                      bundles.filter(b => b.active).map((b) => (
                        <div key={b.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col gap-3">
                          <div className="flex justify-between items-center">
                            <h4 className="font-display font-black text-slate-800 uppercase text-xs tracking-wider">{b.name}</h4>
                            <span className="bg-amber-100 text-amber-800 font-bold text-xs px-2 py-0.5 rounded-full">Save {b.discount_percent}%</span>
                          </div>
                          <p className="text-slate-500 text-xs leading-relaxed">
                            {b.description}
                          </p>
                          <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-1">
                            <div>
                              <span className="text-slate-400 text-[10px] uppercase font-bold">Special Promo Rate</span>
                              <p className="font-display font-black text-red-600 text-lg">${Number(b.price).toFixed(2)}</p>
                            </div>
                            <button
                              onClick={() => addBundleToCart(b.id)}
                              className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-4 py-2 hover:scale-102 rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer"
                            >
                              Add Bundle to Cart
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-6 text-center text-slate-400 text-xs font-semibold">
                        Check back later for premium meal deals!
                      </div>
                    )}
                  </div>
                </div>

                {/* Back to ordering helpful hint */}
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-center">
                  <p className="text-xs text-amber-950 font-semibold mb-3 leading-relaxed">
                    Meal templates are fully customizable! Click below to return to the grill catalog and customize buns, sauces, and extra patties.
                  </p>
                  <button
                    onClick={() => setActiveHeaderTab('menu')}
                    className="bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs px-6 py-2 rounded-full shadow-sm transition-all cursor-pointer"
                  >
                    Go Back to Menu
                  </button>
                </div>

              </div>
            </div>
          </div>
        ) : activeHeaderTab === 'locations' ? (
          /* --- LOCATIONS & DRIVING DIRECTIONS PAGE --- */
          <div className="w-full py-6">
            <div className="bg-slate-950 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl mb-8 relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 opacity-10 select-none pointer-events-none hidden md:flex items-center justify-center">
                <span className="material-symbols-outlined text-[12rem] font-bold">distance</span>
              </div>
              <div>
                <span className="bg-red-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider select-none">Store Locator</span>
                <h2 className="font-display font-black text-3xl md:text-5xl tracking-tight leading-none mt-2">
                  OUR GRILL ZONES
                </h2>
                <p className="text-slate-400 text-xs md:text-sm mt-3 leading-relaxed max-w-xl font-medium">
                  Burgers are served fresh out of the fire at our three Austin flags. View interactive driving routes and tap real Google Map links below to navigate!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Interactive Address Cards */}
              <div className="col-span-1 lg:col-span-7 flex flex-col gap-6">

                {locations && locations.length > 0 ? (
                  locations.map((loc) => (
                    <div key={loc.id} className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col gap-4">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <span className={`text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full inline-block ${loc.isOpen
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-red-50 text-red-650'
                            }`}>
                            {loc.isOpen ? '🟢 Open Now' : '🔴 Closed'}
                          </span>
                          <h3 className="font-display font-black text-slate-850 uppercase text-lg mt-1 tracking-wide">
                            {loc.name}
                          </h3>
                        </div>
                        <span className="text-slate-400 text-xs font-mono">{loc.distance}</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-500 border-t border-slate-100 pt-4 mt-1">
                        <div className="flex flex-col gap-1.5">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Street Address</span>
                          <p className="font-semibold text-slate-700">{loc.address}</p>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Operation Times</span>
                          <p className="font-semibold text-slate-700">{loc.hours}</p>
                        </div>
                      </div>

                      {loc.mapUrl && (
                        <a
                          href={loc.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 mt-2 bg-red-600 hover:bg-red-700 text-white font-display font-black text-xs uppercase px-5 py-3.5 rounded-xl tracking-wider shadow-sm hover:scale-[1.01] active:scale-98 transition-all text-center self-start cursor-pointer"
                        >
                          <MapPin className="w-4 h-4 text-white" />
                          <span>Open location in Google Maps</span>
                        </a>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm text-center text-slate-400 text-xs font-semibold">
                    No locations currently active.
                  </div>
                )}

              </div>

              {/* Right Column: Live Google Map Restaurant Location */}
              <div className="col-span-1 lg:col-span-5 flex flex-col gap-6">
                <div className="bg-white border border-slate-200 rounded-[2.5rem] p-6 shadow-sm flex flex-col gap-4">
                  <div>
                    <h4 className="font-display font-black text-base uppercase tracking-wider text-slate-850">
                      📍 Live Restaurant Location
                    </h4>
                    <p className="text-slate-450 text-[10px] uppercase font-bold tracking-wider mt-0.5 font-mono">Real-time interactive Google Map of our Flagship Grill Zone</p>
                  </div>

                  <div className="w-full h-[350px] overflow-hidden rounded-2xl border border-slate-200 shadow-inner">
                    <iframe
                      src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d16269.899677444548!2d-7.648938300708611!3d33.60646980467733!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sma!4v1780159514637!5m2!1sen!2sma"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen={true}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Flagship Restaurant Location Map"
                    ></iframe>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <p className="text-slate-500 text-xs leading-relaxed font-semibold">
                      🗺️ Type driving directions, explore transit routes, or inspect the surrounding neighborhood easily from the active panel.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-100 border border-slate-200 rounded-2xl p-5 text-slate-700">
                  <p className="text-[11px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">Customer Helpline</p>
                  <p className="text-xs font-semibold leading-relaxed">
                    Have inquiries regarding catering reservations or group lunch deliveries? Call the downtown headquarters during business hours at <strong className="text-slate-900 font-bold">(512) 555-0199</strong>.
                  </p>
                </div>

              </div>
            </div>
          </div>
        ) : isCheckoutMode ? (
          /* CHECKOUT VIEW matching the structured mockup screenshots */
          <div className="w-full max-w-5xl mx-auto py-8">
            <button
              onClick={() => setIsCheckoutMode(false)}
              className="flex items-center gap-2 text-primary hover:text-primary-container font-semibold mb-6 transition-all group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Menu</span>
            </button>

            <h1 className="font-display font-extrabold text-3xl md:text-4xl text-on-surface mb-8">
              Review Your Order
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Side: Cart Items */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                {cart.length === 0 ? (
                  <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-md">
                    <ShoppingBag className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="font-display font-bold text-xl mb-2">Your Cart is Empty</h3>
                    <p className="text-secondary mb-6">Head back to the menu to add delicious items!</p>
                    <button
                      onClick={() => setIsCheckoutMode(false)}
                      className="bg-primary text-white font-semibold px-8 py-3 rounded-full hover:bg-opacity-90 active:scale-95 transition-all"
                    >
                      Browse Menu
                    </button>
                  </div>
                ) : (
                  cart.map((item, index) => (
                    <div
                      key={`${item.product.id}-${index}`}
                      className="bg-white rounded-3xl border border-gray-100 p-6 flex flex-col md:flex-row gap-6 shadow-sm hover:shadow-md transition-shadow relative"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full md:w-40 h-40 object-cover rounded-2xl bg-gray-50 flex-shrink-0"
                      />
                      <div className="flex-grow flex flex-col justify-between">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <h3 className="font-display font-semibold text-xl leading-snug">
                              {item.product.name}
                            </h3>
                            {item.product.category_id === 'burgers' && (
                              <p className="text-sm text-secondary mt-1 font-medium">Extra pickles, medium well</p>
                            )}
                            {item.product.category_id === 'sides' && (
                              <p className="text-sm text-secondary mt-1 font-medium">Large</p>
                            )}
                          </div>
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-secondary hover:text-error hover:bg-error-container/30 p-2 rounded-full transition-all"
                            aria-label="Remove item"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        <div className="flex justify-between items-center mt-6">
                          <span className="font-display font-bold text-xl text-primary">
                            ${(Number(item.product.price) * item.quantity).toFixed(2)}
                          </span>

                          {/* Tactile qty adjustments */}
                          <div className="flex items-center gap-4 bg-gray-100 border border-gray-200/50 rounded-full px-2 py-1 shadow-inner">
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white hover:shadow-sm active:scale-95 transition-all"
                            >
                              <Minus className="w-4 h-4 text-gray-700" />
                            </button>
                            <span className="font-semibold text-sm w-4 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white hover:shadow-sm active:scale-95 transition-all"
                            >
                              <Plus className="w-4 h-4 text-gray-700" />
                            </button>
                          </div>
                        </div>

                        {/* Special Instructions textarea */}
                        <div className="mt-4 relative">
                          <Edit2 className="w-4 h-4 absolute top-3.5 left-4 text-gray-400" />
                          <textarea
                            value={item.specialInstructions || ''}
                            onChange={(e) => {
                              updateCartInstructions(item.product.id, e.target.value);
                            }}
                            placeholder="Add special instructions (e.g., No onions, extra cheese, sauce on side)..."
                            className="w-full bg-gray-50 hover:bg-gray-100/60 focus:bg-white border-none rounded-xl py-3 pl-10 pr-4 text-sm outline-none resize-none h-16 shadow-inner ring-1 ring-transparent focus:ring-1 focus:ring-primary focus:border-transparent transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Right Side: Order Summary sticky bill */}
              <div className="lg:col-span-4 lg:sticky lg:top-28">
                <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-md flex flex-col gap-6">
                  <h2 className="font-display font-bold text-xl pb-4 border-b border-gray-100 flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-primary" />
                    <span>Order Summary</span>
                  </h2>

                  {/* Customer name input */}
                  <div className="flex flex-col gap-2">
                    <label className="font-semibold text-sm text-gray-700" htmlFor="order-name">
                      Order Customer Name
                    </label>
                    <div className="relative">
                      <User className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        id="order-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Who is this order for?"
                        className="w-full bg-gray-50 border-none ring-1 ring-transparent focus:ring-2 focus:ring-primary rounded-xl pl-12 pr-4 py-3 text-base text-gray-800 focus:bg-white transition-all outline-none"
                        required
                      />
                    </div>
                  </div>

                  {/* Customer phone number input (so staff can call him if he is waiting outside) */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-baseline">
                      <label className="font-semibold text-sm text-gray-700" htmlFor="order-phone">
                        Phone Number *
                      </label>
                      <span className="text-[10px] text-red-500 font-bold uppercase tracking-wider font-mono">Required</span>
                    </div>
                    <div className="relative">
                      <Smartphone className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        id="order-phone"
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Enter your phone number"
                        className="w-full bg-gray-50 border-none ring-1 ring-transparent focus:ring-2 focus:ring-primary rounded-xl pl-12 pr-4 py-3 text-base text-gray-800 focus:bg-white transition-all outline-none"
                        required
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                      We will call you on this phone number as soon as your hot food is ready or if your order requires assistance.
                    </p>
                  </div>

                  {/* Cost list items */}
                  <div className="flex flex-col gap-3 py-2 border-b border-gray-100">
                    <div className="flex justify-between text-sm text-secondary">
                      <span>Subtotal</span>
                      <span className="font-medium text-gray-800">${cartSubtotal.toFixed(2)}</span>
                    </div>
                    {appliedPromo && (
                      <div className="flex justify-between text-sm text-emerald-600 font-extrabold">
                        <span>Discount ({appliedPromo.code} -{appliedPromo.discountPercent}%)</span>
                        <span>-${discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm text-secondary">
                      <span>Estimated Tax (8.5%)</span>
                      <span className="font-medium text-gray-800">${cartTax.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Total Amount big bold price */}
                  <div className="flex justify-between items-baseline py-2">
                    <span className="font-display font-bold text-lg">Total</span>
                    <span className="font-display font-extrabold text-3xl text-primary">
                      ${cartTotalAmount.toFixed(2)}
                    </span>
                  </div>

                  {checkoutError && (
                    <div className="bg-error-container text-on-error-container p-3 rounded-xl flex items-start gap-2 text-xs">
                      <CircleAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>{checkoutError}</span>
                    </div>
                  )}

                  {/* Place Order CTA */}
                  <button
                    disabled={isSubmitting || cart.length === 0}
                    onClick={handleCheckoutSubmit}
                    className="w-full bg-primary text-white font-display font-bold py-4 rounded-full flex items-center justify-center gap-2 hover:bg-primary-container active:scale-98 disabled:opacity-50 transition-all shadow-md group"
                  >
                    <span>{isSubmitting ? 'Placing Order...' : 'Place Order'}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>

                  <p className="text-center text-xs text-secondary flex items-center justify-center gap-1">
                    <span className="material-symbols-outlined text-sm">lock</span>
                    <span>Secure kitchen checkout</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* STANDARD RESTAURANT MENU VIEW WITH CATEGORY SIDEBAR */
          <>
            {/* Left Menu Categories Sidebar (Fixed/Desktop Shown) */}
            <aside className="w-64 flex-shrink-0 sticky top-28 bg-white border border-slate-200 rounded-[2rem] py-6 flex flex-col gap-4 shadow-sm hidden md:block">
              <div className="px-6 mb-2">
                <h1 className="font-display font-black text-xl text-slate-850 tracking-tight leading-tight uppercase">
                  Categories
                </h1>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">Freshly prepared</p>
              </div>
              <nav className="flex flex-col gap-2 px-3">
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setSearchQuery('');
                      }}
                      className={`flex items-center gap-4 p-2 rounded-[1.5rem] text-left transition-all group border ${isSelected
                          ? 'bg-amber-50 border-amber-200 scale-[1.02] shadow-sm'
                          : 'text-on-surface-variant hover:bg-slate-50 border-transparent'
                        }`}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm transition-all ${isSelected
                          ? 'bg-primary-container text-on-primary-container ring-4 ring-yellow-100'
                          : 'bg-slate-100 text-slate-500'
                        }`}>
                        <span className="material-symbols-outlined text-2xl font-bold">{cat.icon}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className={`text-sm font-black tracking-tight font-display ${isSelected ? 'text-slate-950 font-black' : 'text-slate-700 font-bold'}`}>
                          {cat.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider">
                          Ready to Bite
                        </span>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Right Side Product Grid Canvas */}
            <main className="flex-1 min-w-0">
              {/* Heading Title Banner */}
              <div className="mb-8">
                <h2 className="font-display font-black text-4xl text-slate-900 tracking-tight uppercase leading-tight transition-all">
                  {selectedCategory} Menu
                </h2>
                <p className="text-sm font-medium text-slate-400 uppercase tracking-widest mt-2">
                  100% freshly cooked. Maximum flavor.
                </p>
              </div>

              {/* Mobile quick horizontal categories bar */}
              <div className="flex md:hidden gap-2 overflow-x-auto pb-4 mb-4 scrollbar-none">
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setSearchQuery('');
                      }}
                      className={`flex items-center gap-2.5 py-2.5 px-4 rounded-full text-nowrap font-black text-xs uppercase tracking-wide transition-all border ${isSelected
                          ? 'bg-yellow-400 text-slate-900 border-yellow-500 shadow-sm ring-4 ring-yellow-100'
                          : 'bg-white border-slate-200 text-slate-600'
                        }`}
                    >
                      <span className="material-symbols-outlined text-sm font-bold">{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Product list grid */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-20 bg-white border border-slate-200 rounded-[2rem]">
                  <Search className="w-12 h-12 mx-auto text-slate-350 mb-4 text-slate-300" />
                  <p className="font-extrabold text-slate-500 font-display uppercase tracking-wide">No items found matching "{searchQuery}"</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredProducts.map((p) => {
                    const isSoldOut = p.stock <= 0;
                    const isLowStock = p.stock > 0 && p.stock <= p.low_stock_threshold;

                    return (
                      <article
                        key={p.id}
                        onClick={() => handleOpenProduct(p)}
                        className={`bg-white rounded-[2rem] p-5 overflow-hidden border-2 border-slate-200/80 flex flex-col group relative transition-all duration-300 shadow-sm hover:shadow-xl ${isSoldOut ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer hover:-translate-y-1'
                          }`}
                      >
                        {/* Banner cover image layout inside its square box */}
                        <div className="aspect-square w-full rounded-2xl overflow-hidden bg-slate-50 relative mb-4 flex items-center justify-center border border-slate-100 shrink-0">
                          {/* Tag indications */}
                          <div className="absolute top-3 left-3 z-10">
                            {isSoldOut ? (
                              <span className="bg-slate-800 text-white font-black text-[10px] py-1 px-2.5 rounded-full uppercase tracking-wider shadow">
                                OUT OF STOCK
                              </span>
                            ) : isLowStock ? (
                              <span className="bg-yellow-400 text-slate-900 font-black text-[10px] py-1 px-2.5 rounded-full uppercase tracking-wider shadow-md ring-2 ring-yellow-105">
                                LOW STOCK ({p.stock})
                              </span>
                            ) : (
                              <span className="bg-red-650 bg-red-600 text-white font-black text-[10px] py-1 px-2.5 rounded-full uppercase tracking-wider shadow transform rotate-3 inline-block">
                                POPULAR
                              </span>
                            )}
                          </div>

                          <img
                            src={p.image}
                            alt={p.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>

                        {/* Descriptions */}
                        <div className="flex flex-col flex-grow">
                          <h3 className="font-display font-black text-lg text-slate-800 leading-tight mb-2 group-hover:text-primary transition-colors">
                            {p.name}
                          </h3>
                          {p.description && p.description.trim() ? (
                            <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed mb-4 flex-grow">
                              {p.description}
                            </p>
                          ) : (
                            <div className="flex-grow min-h-[0.5rem]" />
                          )}
                          <div className="flex justify-between items-center mt-auto pt-2">
                            <span className="text-xl font-black text-red-600 font-mono">
                              ${Number(p.price).toFixed(2)}
                            </span>

                            {isSoldOut ? (
                              <button
                                disabled
                                className="w-10 h-10 bg-slate-100 text-slate-350 rounded-full flex items-center justify-center cursor-not-allowed text-xs"
                              >
                                <Plus className="w-5 h-5 text-slate-400" />
                              </button>
                            ) : (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addToCart(p, 1);
                                }}
                                className="w-10 h-10 bg-yellow-400 hover:bg-yellow-500 text-slate-900 rounded-full flex items-center justify-center active:scale-95 transition-all shadow-sm font-black text-xl hover:shadow cursor-pointer"
                              >
                                <Plus className="w-5 h-5 stroke-[2.5]" />
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </main>
          </>
        )}
      </div>

      {/* Persistence Floating Cart Panel for Desktop */}
      {cart.length > 0 && !isCheckoutMode && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-8 right-8 z-40 glass-card rounded-2xl shadow-xl p-4 flex items-center gap-6 border-l-4 border-l-primary"
        >
          <div className="flex items-center gap-4">
            <div className="bg-primary/15 text-primary w-12 h-12 rounded-full flex items-center justify-center relative">
              <ShoppingBag className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 bg-error text-white font-bold text-xs w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                {cartTotalItems}
              </span>
            </div>
            <div>
              <p className="text-xs text-secondary font-medium uppercase tracking-wide">Your Order</p>
              <p className="font-display font-bold text-lg text-on-surface">${cartSubtotal.toFixed(2)}</p>
            </div>
          </div>
          <button
            onClick={() => setIsCheckoutMode(true)}
            className="bg-primary hover:bg-primary-container text-white hover:text-on-primary-container font-display font-bold px-8 py-3 rounded-full active:scale-95 transition-all shadow-md"
          >
            Checkout
          </button>
        </motion.div>
      )}

      {/* Persistent floating Cart Drawer for Mobile view */}
      {cart.length > 0 && !isCheckoutMode && (
        <div className="fixed bottom-0 left-0 w-full z-40 bg-white border-t border-gray-100 shadow-[0px_-10px_30px_rgba(0,0,0,0.06)] rounded-t-2xl p-4 flex justify-between items-center md:hidden">
          <div className="flex items-center gap-3">
            <div className="relative">
              <ShoppingBag className="w-6 h-6 text-primary" />
              <span className="absolute -top-1 -right-1 bg-error text-white font-bold text-xs w-4.5 h-4.5 rounded-full flex items-center justify-center">
                {cartTotalItems}
              </span>
            </div>
            <div>
              <p className="text-xs text-secondary font-medium">Cart amount</p>
              <p className="font-display font-bold text-base">${cartSubtotal.toFixed(2)}</p>
            </div>
          </div>
          <button
            onClick={() => setIsCheckoutMode(true)}
            className="bg-primary text-white font-semibold text-sm px-6 py-2.5 rounded-full hover:bg-opacity-95 active:scale-95 transition-all shadow-sm"
          >
            Checkout
          </button>
        </div>
      )}

      {/* Product Interactive custom instructions Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2rem] overflow-hidden max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-100"
            >
              {/* Header block with close */}
              <div className="relative h-48 md:h-64 bg-gray-50 flex-shrink-0 overflow-hidden">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm hover:bg-white text-gray-800 p-2 rounded-full transition-all shadow-lg z-10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Inside scroll content */}
              <div className="p-5 md:p-8 overflow-y-auto flex-1 flex flex-col gap-5 custom-scrollbar">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-display font-black text-2xl md:text-3xl tracking-tight leading-snug">
                      {selectedProduct.name}
                    </h2>
                    <span className="font-display font-black text-2xl text-primary">${Number(selectedProduct.price).toFixed(2)}</span>
                  </div>
                  {selectedProduct.description && selectedProduct.description.trim() && (
                    <p className="text-sm text-secondary font-medium mt-2 leading-relaxed">
                      {selectedProduct.description}
                    </p>
                  )}
                </div>

                {/* Optional nutritional mock mock details */}
                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 flex gap-6 justify-around text-center">
                  <div>
                    <p className="text-secondary text-[10px] uppercase font-bold tracking-wider">Calories</p>
                    <p className="font-bold text-gray-800 text-sm mt-0.5">540 kcal</p>
                  </div>
                  <div className="border-r border-gray-200 h-8 self-center"></div>
                  <div>
                    <p className="text-secondary text-[10px] uppercase font-bold tracking-wider">Proteins</p>
                    <p className="font-bold text-gray-800 text-sm mt-0.5">32g</p>
                  </div>
                  <div className="border-r border-gray-200 h-8 self-center"></div>
                  <div>
                    <p className="text-secondary text-[10px] uppercase font-bold tracking-wider">Fats</p>
                    <p className="font-bold text-gray-800 text-sm mt-0.5">24g</p>
                  </div>
                  <div className="border-r border-gray-200 h-8 self-center"></div>
                  <div>
                    <p className="text-secondary text-[10px] uppercase font-bold tracking-wider">Carbs</p>
                    <p className="font-bold text-gray-800 text-sm mt-0.5">45g</p>
                  </div>
                </div>

                {/* Special Instructions text area input */}
                <div className="flex flex-col gap-2">
                  <label className="font-semibold text-sm text-gray-700" htmlFor="modal-inst">
                    Special Instructions
                  </label>
                  <div className="relative">
                    <Edit2 className="w-5 h-5 absolute left-4 top-3.5 text-gray-400" />
                    <textarea
                      id="modal-inst"
                      value={modalInstructions}
                      onChange={(e) => setModalInstructions(e.target.value)}
                      placeholder="No onions, extra sauce, well-done..."
                      className="w-full bg-gray-50 border-none outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all text-sm rounded-xl py-3 pl-12 pr-4 h-20 resize-none shadow-inner"
                    />
                  </div>
                </div>

                {/* Quantity adjustments with Add Button in bottom row */}
                <div className="flex items-center justify-between gap-6 pt-4 mt-auto border-t border-gray-100">
                  <div className="flex items-center gap-4 bg-gray-100 border border-gray-200/50 rounded-full px-3 py-1.5 shadow-inner">
                    <button
                      disabled={modalQuantity <= 1}
                      onClick={() => setModalQuantity(prev => Math.max(1, prev - 1))}
                      className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white hover:shadow p-1.5 active:scale-95 disabled:opacity-50 transition-all"
                    >
                      <Minus className="w-4 h-4 text-gray-700" />
                    </button>
                    <span className="font-extrabold text-base w-4 text-center">{modalQuantity}</span>
                    <button
                      onClick={() => setModalQuantity(prev => prev + 1)}
                      className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white hover:shadow p-1.5 active:scale-95 transition-all"
                    >
                      <Plus className="w-4 h-4 text-gray-700" />
                    </button>
                  </div>

                  <button
                    onClick={handleModalAdd}
                    className="flex-grow bg-primary text-white font-display font-bold py-4 px-6 rounded-full flex items-center justify-center gap-2 hover:bg-primary-container active:scale-98 transition-all shadow-md group"
                  >
                    <span>Add to Cart</span>
                    <span className="font-semibold opacity-80">-</span>
                    <span>${(Number(selectedProduct.price) * modalQuantity).toFixed(2)}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
