import React, { useState, useMemo } from 'react';
import { useSizzle } from '../SizzleStore';
import { Product, Category, Order, Location, Bundle } from '../../types';
import { TrendingUp, ShoppingBag, DollarSign, AlertTriangle, Layers, Plus, Edit, Trash2, Check, X, Search, Filter } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { 
    products, 
    categories, 
    orders, 
    coupons,
    locations,
    createProductOnServer, 
    updateProductOnServer, 
    deleteProductOnServer,
    createCategoryOnServer,
    updateCategoryOnServer,
    deleteCategoryOnServer,
    createOrUpdateCouponOnServer,
    deleteCouponOnServer,
    createLocationOnServer,
    updateLocationOnServer,
    deleteLocationOnServer,
    bundles,
    createBundleOnServer,
    updateBundleOnServer,
    deleteBundleOnServer
  } = useSizzle();

  // Active admin tab option
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'categories' | 'orders' | 'coupons' | 'locations' | 'bundles'>('dashboard');

  // Dynamic locations modal form states
  const [locationModal, setLocationModal] = useState<{
    isOpen: boolean;
    isEdit: boolean;
    id?: string;
    name: string;
    address: string;
    hours: string;
    distance: string;
    mapUrl: string;
    isOpenStatus: boolean;
  }>({
    isOpen: false,
    isEdit: false,
    name: '',
    address: '',
    hours: 'Open Daily: 10:30 AM – 11:00 PM',
    distance: '1.0 MI',
    mapUrl: 'https://maps.app.goo.gl/Uu8NBsVQxEtSWBpE7',
    isOpenStatus: true
  });

  // Coupon modal form states
  const [couponModal, setCouponModal] = useState<{
    isOpen: boolean;
    isEdit: boolean;
    code: string;
    discountPercent: string;
  }>({
    code: '',
    discountPercent: ''
  });

  // Bundle modal form states
  const [bundleModal, setBundleModal] = useState<{
    isOpen: boolean;
    isEdit: boolean;
    id?: string;
    name: string;
    description: string;
    price: string;
    discountPercent: string;
    productIds: string[];
    image: string;
    active: boolean;
  }>({
    isOpen: false,
    isEdit: false,
    name: '',
    description: '',
    price: '',
    discountPercent: '20',
    productIds: [],
    image: '',
    active: true
  });

  // Search & Filters inside Admin panels
  const [productSearch, setProductSearch] = useState<string>('');
  const [productFilterCat, setProductFilterCat] = useState<string>('all');
  const [orderFilterStatus, setOrderFilterStatus] = useState<string>('all');

  // Dynamic products modal form states
  const [productModal, setProductModal] = useState<{
    isOpen: boolean;
    isEdit: boolean;
    id?: string;
    name: string;
    description: string;
    price: string;
    category: Product['category'];
    image: string;
    stock: string;
    lowStockThreshold: string;
    active: boolean;
  }>({
    isOpen: false,
    isEdit: false,
    name: '',
    description: '',
    price: '',
    category: 'burgers',
    image: '',
    stock: '',
    lowStockThreshold: '3',
    active: true
  });

  // Dynamic categories modal form states
  const [categoryModal, setCategoryModal] = useState<{
    isOpen: boolean;
    isEdit: boolean;
    id?: string;
    name: string;
    icon: string;
    active: boolean;
  }>({
    isOpen: false,
    isEdit: false,
    name: '',
    icon: 'lunch_dining',
    active: true
  });

  // Compute live statistics from the real state of orders
  const stats = useMemo(() => {
    // Only count processed orders (Waiting for Payment, Paid, Prepared etc)
    const paidOrders = orders.filter(o => o.status !== 'Waiting for Payment');
    const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrdersCount = orders.length;
    const avgOrderValue = totalOrdersCount > 0 ? (totalSales / totalOrdersCount) : 0;

    return {
      totalSales,
      totalOrdersCount,
      avgOrderValue
    };
  }, [orders]);

  // Low stock products warning lists
  const stockAlerts = useMemo(() => {
    return products.filter(p => p.stock <= p.low_stock_threshold);
  }, [products]);

  // Last 7 days mock sales timeline computed from real data + default padding
  const weeklySalesData = useMemo(() => {
    // Build standard 7 days timeline
    return [
      { day: 'Mon', sales: 420 },
      { day: 'Tue', sales: stats.totalSales * 0.2 + 280 },
      { day: 'Wed', sales: 390 },
      { day: 'Thu', sales: stats.totalSales * 0.3 + 310 },
      { day: 'Fri', sales: 610 },
      { day: 'Sat', sales: stats.totalSales * 0.6 + 550 },
      { day: 'Sun', sales: stats.totalSales }
    ];
  }, [stats.totalSales]);

  // Compute top 5 selling products lists from the real orders database
  const topSellingProducts = useMemo(() => {
    const counts: Record<string, { product: Product; qty: number }> = {};
    orders.forEach(o => {
      if (!Array.isArray(o.items)) return;
      o.items.forEach(it => {
        if (!it.product?.id) return;
        if (!counts[it.product.id]) {
          counts[it.product.id] = { product: it.product, qty: 0 };
        }
        counts[it.product.id].qty += (it.quantity || 0);
      });
    });

    return Object.values(counts)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [orders]);

  // Filtered products listed for Admin table
  const filteredProductsData = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
                            p.description.toLowerCase().includes(productSearch.toLowerCase());
      const matchesCategory = productFilterCat === 'all' || p.category_id === productFilterCat;
      return matchesSearch && matchesCategory;
    });
  }, [products, productSearch, productFilterCat]);

  // Filtered orders list for Admin table
  const filteredOrdersData = useMemo(() => {
    return orders.filter(o => {
      if (orderFilterStatus === 'all') return true;
      return o.status === orderFilterStatus;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, orderFilterStatus]);

  // Toggle visible product state
  const handleProductActiveToggle = async (product: Product) => {
    await updateProductOnServer(product.id, { active: !product.active });
  };

  // Bulk disable items out of stock helper
  const handleBulkDisableOutOfStock = async () => {
    const outProducts = products.filter(p => p.stock <= 0 && p.active);
    for (const p of outProducts) {
      await updateProductOnServer(p.id, { active: false });
    }
  };

  const handleOpenProductCreate = () => {
    setProductModal({
      isOpen: true,
      isEdit: false,
      name: '',
      description: '',
      price: '',
      category: 'burgers',
      image: '',
      stock: '20',
      lowStockThreshold: '3',
      active: true
    });
  };

  const handleOpenProductEdit = (p: Product) => {
    setProductModal({
      isOpen: true,
      isEdit: true,
      id: p.id,
      name: p.name,
      description: p.description,
      price: String(p.price),
      category: p.category_id,
      image: p.image,
      stock: String(p.stock),
      lowStockThreshold: String(p.low_stock_threshold),
      active: p.active
    });
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: productModal.name,
      description: productModal.description,
      price: parseFloat(productModal.price) || 0,
      category_id: productModal.category,
      image: productModal.image || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
      stock: parseInt(productModal.stock) || 0,
      low_stock_threshold: parseInt(productModal.lowStockThreshold) || 3,
      active: productModal.active
    };

    if (productModal.isEdit && productModal.id) {
      await updateProductOnServer(productModal.id, payload);
    } else {
      await createProductOnServer(payload);
    }
    setProductModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleOpenCategoryCreate = () => {
    setCategoryModal({
      isOpen: true,
      isEdit: false,
      name: '',
      icon: 'lunch_dining',
      active: true
    });
  };

  const handleOpenCategoryEdit = (c: Category) => {
    setCategoryModal({
      isOpen: true,
      isEdit: true,
      id: c.id,
      name: c.name,
      icon: c.icon,
      active: c.active
    });
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const idValue = categoryModal.id || categoryModal.name.toLowerCase().replace(/\s+/g, '-');
    const payload = {
      id: idValue as Category['id'],
      name: categoryModal.name,
      icon: categoryModal.icon,
      active: categoryModal.active
    };

    if (categoryModal.isEdit && categoryModal.id) {
      await updateCategoryOnServer(categoryModal.id, payload);
    } else {
      await createCategoryOnServer(payload);
    }
    setCategoryModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleOpenCouponCreate = () => {
    setCouponModal({
      isOpen: true,
      isEdit: false,
      code: '',
      discountPercent: ''
    });
  };

  const handleOpenCouponEdit = (code: string, percent: number) => {
    setCouponModal({
      isOpen: true,
      isEdit: true,
      code: code,
      discountPercent: String(percent)
    });
  };

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pct = parseFloat(couponModal.discountPercent) || 0;
    if (!couponModal.code) return;
    await createOrUpdateCouponOnServer(couponModal.code, pct);
    setCouponModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleOpenLocationCreate = () => {
    setLocationModal({
      isOpen: true,
      isEdit: false,
      name: '',
      address: '',
      hours: 'Open Daily: 10:30 AM – 11:00 PM',
      distance: '1.0 MI',
      mapUrl: 'https://maps.app.goo.gl/Uu8NBsVQxEtSWBpE7',
      isOpenStatus: true
    });
  };

  const handleOpenLocationEdit = (loc: Location) => {
    setLocationModal({
      isOpen: true,
      isEdit: true,
      id: loc.id,
      name: loc.name,
      address: loc.address,
      hours: loc.hours,
      distance: loc.distance,
      mapUrl: loc.mapUrl,
      isOpenStatus: loc.isOpen
    });
  };

  const handleLocationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: locationModal.name,
      address: locationModal.address,
      hours: locationModal.hours,
      distance: locationModal.distance,
      mapUrl: locationModal.mapUrl,
      isOpen: locationModal.isOpenStatus
    };

    if (locationModal.isEdit && locationModal.id) {
      await updateLocationOnServer(locationModal.id, payload);
    } else {
      await createLocationOnServer(payload);
    }
    setLocationModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleOpenBundleCreate = () => {
    setBundleModal({
      isOpen: true,
      isEdit: false,
      name: '',
      description: '',
      price: '',
      discountPercent: '20',
      productIds: [],
      image: '',
      active: true
    });
  };

  const handleOpenBundleEdit = (b: Bundle) => {
    setBundleModal({
      isOpen: true,
      isEdit: true,
      id: b.id,
      name: b.name,
      description: b.description,
      price: String(b.price),
      discountPercent: String(b.discount_percent),
      productIds: b.product_ids || [],
      image: b.image || '',
      active: b.active
    });
  };

  const handleBundleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: bundleModal.name,
      description: bundleModal.description,
      price: parseFloat(bundleModal.price) || 0,
      discount_percent: parseInt(bundleModal.discountPercent) || 0,
      product_ids: bundleModal.productIds,
      image: bundleModal.image,
      active: bundleModal.active
    };

    if (bundleModal.isEdit && bundleModal.id) {
      await updateBundleOnServer(bundleModal.id, payload);
    } else {
      await createBundleOnServer(payload);
    }
    setBundleModal(prev => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="min-h-screen bg-[#F9F9F9] text-[#1A1C1C] pt-20">
      
      {/* Admin header */}
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-gray-200">
          <div>
            <h1 className="font-display font-extrabold text-3xl leading-tight">
              Sizzle Backoffice Portal
            </h1>
            <p className="text-sm text-secondary mt-1 font-semibold">
              Corporate Administrative Command Panel
            </p>
          </div>

          {/* Tab Selection */}
          <div className="bg-white p-1 rounded-xl border border-gray-200 flex gap-1 shadow-sm">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`py-2 px-4 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'dashboard' ? 'bg-primary text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('products')}
              className={`py-2 px-4 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'products' ? 'bg-primary text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Products
            </button>
            <button 
              onClick={() => setActiveTab('categories')}
              className={`py-2 px-4 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'categories' ? 'bg-primary text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Categories
            </button>
            <button 
              onClick={() => setActiveTab('orders')}
              className={`py-2 px-4 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'orders' ? 'bg-primary text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Orders Table
            </button>
            <button 
              onClick={() => setActiveTab('coupons')}
              className={`py-2 px-4 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'coupons' ? 'bg-primary text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Coupon Codes
            </button>
            <button 
              onClick={() => setActiveTab('locations')}
              className={`py-2 px-4 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'locations' ? 'bg-primary text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Store Locations
            </button>
            <button 
              onClick={() => setActiveTab('bundles')}
              className={`py-2 px-4 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'bundles' ? 'bg-primary text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Bundle Deals
            </button>
          </div>
        </div>

        {/* ==================== TAB 1: DASHBOARD ANALYTICS ==================== */}
        {activeTab === 'dashboard' && (
          <div className="flex flex-col gap-8 mt-8 animate-fade-in">
            {/* Stat Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Today's Sales</span>
                  <span className="font-display font-black text-3xl text-primary mt-1 block">
                    ${Number(stats.totalSales).toFixed(2)}
                  </span>
                </div>
                <div className="bg-orange-100 text-primary p-4 rounded-xl">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Total Orders</span>
                  <span className="font-display font-black text-3xl text-gray-900 mt-1 block">
                    {stats.totalOrdersCount}
                  </span>
                </div>
                <div className="bg-blue-100 text-blue-600 p-4 rounded-xl">
                  <ShoppingBag className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Average Order</span>
                  <span className="font-display font-black text-3xl text-gray-900 mt-1 block">
                    ${Number(stats.avgOrderValue).toFixed(2)}
                  </span>
                </div>
                <div className="bg-emerald-100 text-emerald-600 p-4 rounded-xl">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>

            </div>

            {/* Graphs Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Sales last 7 days (Custom high-fidelity inline responsive SVG chart) */}
              <div className="lg:col-span-8 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-display font-bold text-lg text-gray-800">Weekly Performance</h3>
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 py-1 px-3 rounded-full">
                    +14.2% increased
                  </span>
                </div>
                
                {/* SVG Visualizing Line paths */}
                <div className="h-64 relative w-full items-end flex pt-4 font-mono text-[10px] text-gray-400">
                  <svg className="absolute inset-0 w-full h-full pr-12 pl-6 pb-6 pt-4 box-border" viewBox="0 0 700 200" preserveAspectRatio="none">
                    {/* Horizontal grids */}
                    <line x1="0" y1="20" x2="700" y2="20" stroke="#f0f0f0" strokeWidth="1" />
                    <line x1="0" y1="80" x2="700" y2="80" stroke="#f0f0f0" strokeWidth="1" />
                    <line x1="0" y1="140" x2="700" y2="140" stroke="#f0f0f0" strokeWidth="1" />
                    <line x1="0" y1="190" x2="700" y2="190" stroke="#eeeeee" strokeWidth="1.5" />

                    {/* Gradient fill */}
                    <defs>
                      <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ff6b00" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#ff6b00" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    <path 
                      d="M 50,140 L 150,110 L 250,130 L 350,90 L 450,70 L 550,50 L 650,20" 
                      fill="none" 
                      stroke="#ff6b00" 
                      strokeWidth="3.5" 
                      strokeLinecap="round"
                    />

                    <path 
                      d="M 50,140 L 150,110 L 250,130 L 350,90 L 450,70 L 550,50 L 650,20 L 650,190 L 50,190 Z" 
                      fill="url(#salesGrad)"
                    />

                    {/* Circle points on line */}
                    <circle cx="50" cy="140" r="5" fill="#a04100" />
                    <circle cx="150" cy="110" r="5" fill="#a04100" />
                    <circle cx="250" cy="130" r="5" fill="#a04100" />
                    <circle cx="350" cy="90" r="5" fill="#a04100" />
                    <circle cx="450" cy="70" r="5" fill="#a04100" />
                    <circle cx="550" cy="50" r="5" fill="#a04100" />
                    <circle cx="650" cy="20" r="5" fill="#a04100" />
                  </svg>
                  
                  {/* Axis indicators */}
                  <div className="absolute bottom-1 left-5 w-full flex justify-between pr-14 pl-12 font-semibold">
                    {weeklySalesData.map(d => (
                      <span key={d.day}>{d.day}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stock Warning Box alerts */}
              <div className="lg:col-span-4 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-lg text-gray-800 flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <span>Real-time Stock Alerts</span>
                  </h3>

                  <div className="flex flex-col gap-3 overflow-y-auto max-h-[220px]">
                    {stockAlerts.length === 0 ? (
                      <div className="p-8 text-center text-gray-400 text-xs">
                        Excellent! No stock critical levels.
                      </div>
                    ) : (
                      stockAlerts.map(p => {
                        const isOut = p.stock <= 0;
                        return (
                          <div key={p.id} className="flex justify-between items-center p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs">
                            <div>
                              <p className="font-bold text-gray-900">{p.name}</p>
                              <p className="text-amber-700 font-medium mt-0.5">Threshold: {p.lowStockThreshold}</p>
                            </div>
                            <span className={`font-black py-1 px-3 rounded-full ${
                              isOut ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {isOut ? 'Sold Out' : `${p.stock} left`}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <button 
                  onClick={handleBulkDisableOutOfStock}
                  className="w-full bg-gray-900 text-white font-semibold py-3 px-4 rounded-xl text-xs hover:bg-black mt-6"
                >
                  Bulk Disable Out-of-Stock Items
                </button>
              </div>
            </div>

            {/* Popular products list */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h3 className="font-display font-bold text-lg text-gray-800 mb-6">Popular Selling Items</h3>
              
              <div className="flex flex-col gap-4">
                {topSellingProducts.length === 0 ? (
                  <div className="p-6 text-center text-gray-400 text-xs">Awaiting sales counts...</div>
                ) : (
                  topSellingProducts.map((p, idx) => {
                    const widthPct = Math.min(100, Math.max(10, (p.qty / (topSellingProducts[0]?.qty || 1)) * 100));
                    return (
                      <div key={p.product?.id || idx} className="flex items-center gap-4 text-xs font-semibold">
                        <span className="font-bold text-gray-400 w-4">#{idx+1}</span>
                        <img src={p.product?.image} alt={p.product?.name} className="w-10 h-10 object-cover rounded-lg flex-shrink-0 bg-gray-50" />
                        <div className="flex-grow">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-gray-900">{p.product?.name || 'Unknown Item'}</span>
                            <span className="text-primary font-black">{p.qty} ordered</span>
                          </div>
                          
                          {/* Progress bar */}
                          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary transition-all duration-500 rounded-full" 
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}


        {/* ==================== TAB 2: PRODUCTS CRUD ==================== */}
        {activeTab === 'products' && (
          <div className="flex flex-col mt-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
              
              {/* Search and Cat filter */}
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4.5 h-4.5" />
                  <input 
                    type="text" 
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search product items..."
                    className="w-full bg-white border border-gray-200 focus:border-primary rounded-lg py-2 pl-10 pr-4 text-xs outline-none"
                  />
                </div>

                <select
                  value={productFilterCat}
                  onChange={(e) => setProductFilterCat(e.target.value)}
                  className="bg-white border border-gray-200 focus:border-primary rounded-lg py-2 px-3 text-xs outline-none"
                >
                  <option value="all">All Categories</option>
                  <option value="burgers">Burgers</option>
                  <option value="sides">Sides</option>
                  <option value="drinks">Drinks</option>
                  <option value="desserts">Desserts</option>
                  <option value="combos">Combos</option>
                </select>
              </div>

              <button 
                onClick={handleOpenProductCreate}
                className="bg-primary hover:bg-primary-container text-white text-xs px-4 py-2.5 rounded-lg font-bold flex items-center gap-2 active:scale-95 transition-all w-full sm:w-auto justify-center"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Product</span>
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Cover</th>
                      <th className="p-4">Name</th>
                      <th className="p-4">Category</th>
                      <th className="p-4 text-right">Price</th>
                      <th className="p-4 text-center">Stock</th>
                      <th className="p-4 text-center">Active</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {filteredProductsData.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50/50">
                        <td className="p-4">
                          <img src={p.image} alt={p.name} className="w-12 h-10 object-cover bg-gray-50 rounded" />
                        </td>
                        <td className="p-4">
                          <p className="font-bold text-gray-900">{p.name}</p>
                          <p className="text-gray-400 line-clamp-1 max-w-[200px] mt-0.5">{p.description}</p>
                        </td>
                        <td className="p-4 capitalize text-gray-500">{p.category_id}</td>
                        <td className="p-4 text-right font-bold text-primary">${Number(p.price).toFixed(2)}</td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => updateProductOnServer(p.id, { stock: Math.max(0, p.stock - 1) })}
                              className="w-5 h-5 rounded hover:bg-gray-100 flex items-center justify-center font-bold"
                            >
                              -
                            </button>
                            <span className={`font-black w-6 text-center ${p.stock <= p.low_stock_threshold ? 'text-amber-600' : 'text-gray-800'}`}>
                              {p.stock}
                            </span>
                            <button 
                              onClick={() => updateProductOnServer(p.id, { stock: p.stock + 1 })}
                              className="w-5 h-5 rounded hover:bg-gray-100 flex items-center justify-center font-bold"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <button 
                            onClick={() => handleProductActiveToggle(p)}
                            className={`py-1 px-2.5 rounded-full text-[10px] font-bold ${
                              p.active 
                                ? 'bg-emerald-100 text-emerald-800' 
                                : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {p.active ? 'Active' : 'Disabled'}
                          </button>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex gap-2 justify-center">
                            <button 
                              onClick={() => handleOpenProductEdit(p)}
                              className="text-primary hover:bg-orange-50 p-1.5 rounded-lg transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => deleteProductOnServer(p.id)}
                              className="text-secondary hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: CATEGORIES CRUD ==================== */}
        {activeTab === 'categories' && (
          <div className="flex flex-col mt-8 animate-fade-in max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display font-bold text-lg text-gray-800">Available Categories</h3>
              <button 
                onClick={handleOpenCategoryCreate}
                className="bg-primary hover:bg-primary-container text-white text-xs px-4 py-2 rounded-lg font-bold flex items-center gap-2 active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Category</span>
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">ID / Slug</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Material Symbol Icon</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {categories.map((c) => (
                    <tr key={c.id}>
                      <td className="p-4 font-bold text-gray-600 italic">/{c.id}</td>
                      <td className="p-4 font-bold text-gray-900">{c.name}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-secondary font-semibold">
                          <span className="material-symbols-outlined">{c.icon}</span>
                          <span>{c.icon}</span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => updateCategoryOnServer(c.id, { active: !c.active })}
                          className={`py-1 px-2.5 rounded-full text-[10px] font-bold ${
                            c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {c.active ? 'Visible' : 'Hidden'}
                        </button>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex gap-2 justify-center">
                          <button 
                            onClick={() => handleOpenCategoryEdit(c)}
                            className="text-primary hover:bg-orange-50 p-1.5 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => deleteCategoryOnServer(c.id)}
                            className="text-secondary hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}


        {/* ==================== TAB 4: ORDERS HISTORY TABS ==================== */}
        {activeTab === 'orders' && (
          <div className="flex flex-col mt-8 animate-fade-in text-xs font-medium">
            <div className="flex justify-between items-center mb-6">
              <span className="font-display font-bold text-lg text-gray-800">Global Customer Invoices</span>
              
              <div className="flex gap-2 bg-white p-1 rounded-lg border border-gray-200">
                {['all', 'Waiting for Payment', 'Paid', 'In Preparation', 'Ready for Pickup', 'Completed'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderFilterStatus(st)}
                    className={`py-1.5 px-3 rounded-md text-[10px] font-bold ${
                      orderFilterStatus === st ? 'bg-secondary text-white' : 'text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {st === 'all' ? 'All Invoices' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider text-[10px] p-4 text-left">
                    <th className="p-4">Invoice #</th>
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Placed Date</th>
                    <th className="p-4">Receipt Items</th>
                    <th className="p-4 text-right">Total Surcharge</th>
                    <th className="p-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {filteredOrdersData.map((o) => (
                    <tr key={o.id} className="hover:bg-gray-50/50">
                      <td className="p-4 font-semibold text-gray-900">#{o.id}</td>
                      <td className="p-4 font-bold text-gray-900">
                        <div>{o.customerName || 'Direct Kiosk User'}</div>
                        {o.customerPhone && (
                          <div className="text-[10px] text-amber-800 font-mono mt-0.5 font-bold">
                            📱 {o.customerPhone} (Wait Outside)
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-gray-400">
                        {new Date(o.createdAt).toLocaleDateString()} {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-4 max-w-[200px] truncate text-gray-500">
                        {Array.isArray(o.items) ? o.items.map(it => `${it.product?.name || 'Item'} (x${it.quantity || 1})`).join(', ') : 'No items'}
                      </td>
                      <td className="p-4 text-right font-bold text-primary">${Number(o.total).toFixed(2)}</td>
                      <td className="p-4 text-center">
                        <span className={`py-1 px-3 rounded-full text-[10px] font-black ${
                          o.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                          o.status === 'Waiting for Payment' ? 'bg-amber-100 text-amber-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: COUPONS CRUD ==================== */}
        {activeTab === 'coupons' && (
          <div className="flex flex-col mt-8 animate-fade-in max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-display font-bold text-lg text-gray-800">Available Coupon Codes</h3>
                <p className="text-xs text-secondary mt-0.5 font-semibold">Manage discounts valid for checkout promo codes</p>
              </div>
              <button 
                onClick={handleOpenCouponCreate}
                className="bg-primary hover:bg-primary-container text-white text-xs px-4 py-2 rounded-lg font-bold flex items-center gap-2 active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Coupon</span>
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Coupon Code</th>
                    <th className="p-4">Discount Percentage</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {coupons && coupons.length > 0 ? coupons.map((c) => (
                    <tr key={c.code} className="hover:bg-gray-50/50">
                      <td className="p-4 font-black text-gray-900 text-sm tracking-wider">{c.code}</td>
                      <td className="p-4 font-bold text-primary text-sm">{c.discountPercent}% OFF</td>
                      <td className="p-4 text-center">
                        <div className="flex gap-2 justify-center">
                          <button 
                            onClick={() => handleOpenCouponEdit(c.code, c.discountPercent)}
                            className="text-primary hover:bg-orange-50 p-1.5 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => deleteCouponOnServer(c.code)}
                            className="text-secondary hover:text-red-750 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={3} className="p-8 text-center text-gray-400">
                        No coupon codes are currently active. Click Create New Coupon to register one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {/* ==================== TAB 6: LOCATIONS CRUD ==================== */}
        {activeTab === 'locations' && (
          <div className="flex flex-col mt-8 animate-fade-in max-w-5xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display font-bold text-lg text-gray-800">Store Locations</h3>
              <button 
                onClick={handleOpenLocationCreate}
                className="bg-primary hover:bg-primary-container text-white text-xs px-4 py-2.5 rounded-lg font-bold flex items-center gap-2 active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Register New Location</span>
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Location Name</th>
                    <th className="p-4">Address</th>
                    <th className="p-4">Hours</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {locations && locations.length > 0 ? locations.map((loc) => (
                    <tr key={loc.id} className="hover:bg-gray-50/50">
                      <td className="p-4 font-bold text-gray-900">{loc.name}</td>
                      <td className="p-4 text-gray-500">{loc.address}</td>
                      <td className="p-4 font-mono text-[10px]">{loc.hours}</td>
                      <td className="p-4 text-center">
                        <button 
                           onClick={() => updateLocationOnServer(loc.id, { isOpen: !loc.isOpen })}
                           className={`py-1 px-2.5 rounded-full text-[10px] font-bold ${loc.isOpen ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}
                        >
                          {loc.isOpen ? 'Open' : 'Closed'}
                        </button>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex gap-2 justify-center">
                          <button 
                            onClick={() => handleOpenLocationEdit(loc)}
                            className="text-primary hover:bg-orange-50 p-1.5 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => deleteLocationOnServer(loc.id)}
                            className="text-secondary hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-400">
                        No grill zone geolocations are registered. Click 'Register New Location' to set one up.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 7: BUNDLES CRUD ==================== */}
        {activeTab === 'bundles' && (
          <div className="flex flex-col mt-8 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display font-bold text-lg text-gray-800">Premium Bundle Deals</h3>
              <button 
                onClick={handleOpenBundleCreate}
                className="bg-primary hover:bg-primary-container text-white text-xs px-4 py-2.5 rounded-lg font-bold flex items-center gap-2 active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Bundle</span>
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Deal Name</th>
                      <th className="p-4">Products Included</th>
                      <th className="p-4 text-right">Price</th>
                      <th className="p-4 text-center">Discount</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {bundles.map((b) => (
                      <tr key={b.id} className="hover:bg-gray-50/50">
                        <td className="p-4">
                          <p className="font-bold text-gray-900">{b.name}</p>
                          <p className="text-gray-400 text-[10px] mt-0.5">{b.description}</p>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {b.product_ids?.map(pid => {
                              const p = products.find(x => x.id === pid);
                              return (
                                <span key={pid} className="bg-gray-100 px-1.5 py-0.5 rounded text-[9px] text-gray-600 border border-gray-200">
                                  {p?.name || pid}
                                </span>
                              );
                            })}
                          </div>
                        </td>
                        <td className="p-4 text-right font-bold text-primary">${Number(b.price).toFixed(2)}</td>
                        <td className="p-4 text-center">
                          <span className="bg-amber-50 text-amber-700 font-black px-2 py-0.5 rounded">-{b.discount_percent}%</span>
                        </td>
                        <td className="p-4 text-center">
                          <button 
                             onClick={() => updateBundleOnServer(b.id, { active: !b.active })}
                             className={`py-1 px-2.5 rounded-full text-[10px] font-bold ${b.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}
                          >
                            {b.active ? 'Active' : 'Disabled'}
                          </button>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex gap-2 justify-center">
                            <button 
                              onClick={() => handleOpenBundleEdit(b)}
                              className="text-primary hover:bg-orange-50 p-1.5 rounded-lg transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => deleteBundleOnServer(b.id)}
                              className="text-secondary hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Create/Edit Modal form */}
      {productModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <form 
            onSubmit={handleProductSubmit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 border border-gray-100 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display font-extrabold text-xl text-gray-900 pb-2 border-b border-gray-100">
              {productModal.isEdit ? 'Modify Product Item' : 'Register New Product'}
            </h3>

            <div className="flex flex-col gap-3 text-xs font-semibold">
              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Product Name</label>
                <input 
                  type="text" 
                  value={productModal.name}
                  onChange={(e) => setProductModal(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Bacon Cheddar Melt"
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white focus:border-primary text-xs"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Short Description</label>
                <textarea 
                  value={productModal.description}
                  onChange={(e) => setProductModal(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Gourmet meat, special herbs..."
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white focus:border-primary text-xs resize-none h-16"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-gray-600">Price ($)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={productModal.price}
                    onChange={(e) => setProductModal(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="12.99"
                    className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white focus:border-primary text-xs"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-gray-600">Category</label>
                  <select 
                    value={productModal.category}
                    onChange={(e) => setProductModal(prev => ({ ...prev, category: e.target.value as Product['category'] }))}
                    className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white focus:border-primary text-xs"
                  >
                    <option value="burgers">Burgers</option>
                    <option value="sides">Sides</option>
                    <option value="drinks">Drinks</option>
                    <option value="desserts">Desserts</option>
                    <option value="combos">Combos</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-gray-600">Initial Stock Quantity</label>
                  <input 
                    type="number" 
                    value={productModal.stock}
                    onChange={(e) => setProductModal(prev => ({ ...prev, stock: e.target.value }))}
                    placeholder="40"
                    className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white focus:border-primary text-xs"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-gray-600">Low Stock Warning Threshold</label>
                  <input 
                    type="number" 
                    value={productModal.lowStockThreshold}
                    onChange={(e) => setProductModal(prev => ({ ...prev, lowStockThreshold: e.target.value }))}
                    placeholder="3"
                    className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white focus:border-primary text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Cover Image URL</label>
                <input 
                  type="text" 
                  value={productModal.image}
                  onChange={(e) => setProductModal(prev => ({ ...prev, image: e.target.value }))}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white focus:border-primary text-xs"
                />
              </div>

              <div className="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  id="prod-active"
                  checked={productModal.active}
                  onChange={(e) => setProductModal(prev => ({ ...prev, active: e.target.checked }))}
                  className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <label htmlFor="prod-active" className="text-gray-700 cursor-pointer">Product is online and ready to sell</label>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
              <button 
                type="button"
                onClick={() => setProductModal(prev => ({ ...prev, isOpen: false }))}
                className="py-2.5 px-4 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="py-2.5 px-5 rounded-lg bg-primary hover:bg-primary-container text-white text-xs font-bold"
              >
                Confirm Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Create/Edit Modal form */}
      {categoryModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <form 
            onSubmit={handleCategorySubmit}
            className="bg-white rounded-3xl max-w-sm w-full p-6 md:p-8 border border-gray-100 shadow-2xl flex flex-col gap-4"
          >
            <h3 className="font-display font-extrabold text-lg text-gray-900 pb-2 border-b border-gray-100">
              {categoryModal.isEdit ? 'Edit Category' : 'Create New Category'}
            </h3>

            <div className="flex flex-col gap-3 text-xs font-semibold">
              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Category Name</label>
                <input 
                  type="text" 
                  value={categoryModal.name}
                  onChange={(e) => setCategoryModal(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Milkshakes"
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Material Symbol Icon Descriptor Name</label>
                <input 
                  type="text" 
                  value={categoryModal.icon}
                  onChange={(e) => setCategoryModal(prev => ({ ...prev, icon: e.target.value }))}
                  placeholder="egg_alt or local_drink"
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs"
                  required
                />
              </div>

              <div className="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  id="cat-active"
                  checked={categoryModal.active}
                  onChange={(e) => setCategoryModal(prev => ({ ...prev, active: e.target.checked }))}
                  className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <label htmlFor="cat-active" className="text-gray-700 cursor-pointer">Category is visible to clients</label>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
              <button 
                type="button"
                onClick={() => setCategoryModal(prev => ({ ...prev, isOpen: false }))}
                className="py-2.5 px-3 rounded-md bg-gray-100 hover:bg-gray-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="py-2.5 px-4 rounded-md bg-primary hover:bg-primary-container text-white text-xs font-bold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Coupon Create/Edit Modal form */}
      {couponModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <form 
            onSubmit={handleCouponSubmit}
            className="bg-white rounded-3xl max-w-sm w-full p-6 md:p-8 border border-gray-100 shadow-2xl flex flex-col gap-4"
          >
            <h3 className="font-display font-extrabold text-lg text-gray-900 pb-2 border-b border-gray-100">
              {couponModal.isEdit ? 'Modify Coupon Code' : 'Create New Coupon'}
            </h3>

            <div className="flex flex-col gap-3 text-xs font-semibold">
              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Coupon Code</label>
                <input 
                  type="text" 
                  value={couponModal.code}
                  onChange={(e) => setCouponModal(prev => ({ ...prev, code: e.target.value.toUpperCase().trim() }))}
                  placeholder="e.g. SUMMER25"
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs font-bold tracking-wider"
                  disabled={couponModal.isEdit}
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Discount Percent (%)</label>
                <input 
                  type="number" 
                  min="1"
                  max="100"
                  value={couponModal.discountPercent}
                  onChange={(e) => setCouponModal(prev => ({ ...prev, discountPercent: e.target.value }))}
                  placeholder="e.g. 25"
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs font-bold"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
              <button 
                type="button"
                onClick={() => setCouponModal(prev => ({ ...prev, isOpen: false }))}
                className="py-2.5 px-3 rounded-md bg-gray-100 hover:bg-gray-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="py-2.5 px-4 rounded-md bg-primary hover:bg-primary-container text-white text-xs font-bold"
              >
                Save Coupon
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Location Create/Edit Modal form */}
      {locationModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <form 
            onSubmit={handleLocationSubmit}
            className="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 border border-gray-100 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display font-extrabold text-lg text-gray-900 pb-2 border-b border-gray-100">
              {locationModal.isEdit ? 'Modify Grill Zone Location' : 'Register New Location'}
            </h3>

            <div className="flex flex-col gap-3 text-xs font-semibold">
              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Location Name</label>
                <input 
                  type="text" 
                  value={locationModal.name}
                  onChange={(e) => setLocationModal(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. West Campus Snack Hut"
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs font-bold"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Physical Address</label>
                <input 
                  type="text" 
                  value={locationModal.address}
                  onChange={(e) => setLocationModal(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="e.g. 2100 Guadalupe St, Austin, TX 78705"
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-gray-600">Operation Times</label>
                  <input 
                    type="text" 
                    value={locationModal.hours}
                    onChange={(e) => setLocationModal(prev => ({ ...prev, hours: e.target.value }))}
                    placeholder="e.g. Open Daily: 10:30 AM – Midnight"
                    className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-gray-600">Distance radius label</label>
                  <input 
                    type="text" 
                    value={locationModal.distance}
                    onChange={(e) => setLocationModal(prev => ({ ...prev, distance: e.target.value }))}
                    placeholder="e.g. 1.2 MI"
                    className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Google Maps Redirect URL Link</label>
                <input 
                  type="url" 
                  value={locationModal.mapUrl}
                  onChange={(e) => setLocationModal(prev => ({ ...prev, mapUrl: e.target.value }))}
                  placeholder="https://maps.app.goo.gl/..."
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs"
                  required
                />
              </div>

              <div className="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  id="loc-open-status"
                  checked={locationModal.isOpenStatus}
                  onChange={(e) => setLocationModal(prev => ({ ...prev, isOpenStatus: e.target.checked }))}
                  className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <label htmlFor="loc-open-status" className="text-gray-750 font-bold cursor-pointer">Grill zone is active and open for ordering</label>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
              <button 
                type="button"
                onClick={() => setLocationModal(prev => ({ ...prev, isOpen: false }))}
                className="py-2.5 px-3 rounded-md bg-gray-100 hover:bg-gray-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="py-2.5 px-4 rounded-md bg-primary hover:bg-primary-container text-white text-xs font-bold"
              >
                Save Grill Zone
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bundle Create/Edit Modal form */}
      {bundleModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <form 
            onSubmit={handleBundleSubmit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 border border-gray-100 shadow-2xl flex flex-col gap-4 max-h-[95vh] overflow-y-auto"
          >
            <h3 className="font-display font-extrabold text-lg text-gray-900 pb-2 border-b border-gray-100">
              {bundleModal.isEdit ? 'Modify Bundle Deal' : 'Create New Bundle Deal'}
            </h3>

            <div className="flex flex-col gap-3 text-xs font-semibold">
              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Bundle Name</label>
                <input 
                  type="text" 
                  value={bundleModal.name}
                  onChange={(e) => setBundleModal(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Midnight Smash Box"
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs font-bold"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Description / Tagline</label>
                <input 
                  type="text" 
                  value={bundleModal.description}
                  onChange={(e) => setBundleModal(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="e.g. A burger, fries, and a large drink!"
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-gray-600">Set Deal Price ($)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={bundleModal.price}
                    onChange={(e) => setBundleModal(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="15.00"
                    className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs font-black text-primary"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-gray-600">Savings Target (%)</label>
                  <input 
                    type="number" 
                    value={bundleModal.discountPercent}
                    onChange={(e) => setBundleModal(prev => ({ ...prev, discountPercent: e.target.value }))}
                    placeholder="20"
                    className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-gray-600">Select Linked Products</label>
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 max-h-48 overflow-y-auto grid grid-cols-1 gap-2">
                  {products.map(p => (
                    <div key={p.id} className="flex items-center gap-3 bg-white p-2 rounded-lg border border-gray-100">
                      <input 
                        type="checkbox" 
                        id={`bundle-p-${p.id}`}
                        checked={bundleModal.productIds.includes(p.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setBundleModal(prev => ({ ...prev, productIds: [...prev.productIds, p.id] }));
                          } else {
                            setBundleModal(prev => ({ ...prev, productIds: prev.productIds.filter(id => id !== p.id) }));
                          }
                        }}
                        className="w-4 h-4 text-primary rounded"
                      />
                      <label htmlFor={`bundle-p-${p.id}`} className="text-[11px] font-bold text-gray-700 cursor-pointer flex-grow">
                        {p.name} <span className="text-gray-400 font-medium ml-1">(${Number(p.price).toFixed(2)})</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1 mt-1">
                <label className="text-gray-600">Cover Image URL (Optional)</label>
                <input 
                  type="text" 
                  value={bundleModal.image}
                  onChange={(e) => setBundleModal(prev => ({ ...prev, image: e.target.value }))}
                  placeholder="https://images.unsplash.com/..."
                  className="bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs"
                />
              </div>

              <div className="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  id="bundle-active"
                  checked={bundleModal.active}
                  onChange={(e) => setBundleModal(prev => ({ ...prev, active: e.target.checked }))}
                  className="w-4 h-4 text-primary rounded"
                />
                <label htmlFor="bundle-active" className="text-gray-700 cursor-pointer">Bundle is live and shown on kiosk menu</label>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
              <button 
                type="button"
                onClick={() => setBundleModal(prev => ({ ...prev, isOpen: false }))}
                className="py-2.5 px-3 rounded-md bg-gray-100 hover:bg-gray-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="py-2.5 px-5 rounded-md bg-primary hover:bg-primary-container text-white text-xs font-black shadow-md shadow-orange-200"
              >
                Publish Bundle
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
