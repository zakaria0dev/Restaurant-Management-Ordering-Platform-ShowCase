import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Order, Category, CartItem, Coupon, Location, Bundle } from '../types';
import { sound } from './AudioEffects';

interface SizzleContextType {
  products: Product[];
  categories: Category[];
  orders: Order[];
  cart: CartItem[];
  coupons: Coupon[];
  locations: Location[];
  bundles: Bundle[];
  currentOrder: Order | null;
  setCurrentOrder: (order: Order | null) => void;
  addToCart: (product: Product, quantity: number, instructions?: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  updateCartInstructions: (productId: string, instructions: string) => void;
  clearCart: () => void;
  submitOrder: (customerName: string, customerPhone?: string) => Promise<Order>;
  updateOrderStatusOnServer: (orderId: string, status: Order['status']) => Promise<void>;
  processCashierPayment: (orderId: string, method: 'Cash' | 'Card', received: number) => Promise<void>;
  fetchProducts: () => Promise<void>;
  fetchOrders: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchCoupons: () => Promise<void>;
  fetchLocations: () => Promise<void>;
  fetchBundles: () => Promise<void>;
  createProductOnServer: (p: Partial<Product>) => Promise<void>;
  updateProductOnServer: (id: string, p: Partial<Product>) => Promise<void>;
  deleteProductOnServer: (id: string) => Promise<void>;
  createCategoryOnServer: (c: Partial<Category>) => Promise<void>;
  updateCategoryOnServer: (id: string, c: Partial<Category>) => Promise<void>;
  deleteCategoryOnServer: (id: string) => Promise<void>;
  createOrUpdateCouponOnServer: (code: string, discountPercent: number) => Promise<void>;
  deleteCouponOnServer: (code: string) => Promise<void>;
  createLocationOnServer: (l: Partial<Location>) => Promise<void>;
  updateLocationOnServer: (id: string, l: Partial<Location>) => Promise<void>;
  deleteLocationOnServer: (id: string) => Promise<void>;
  createBundleOnServer: (b: Partial<Bundle>) => Promise<void>;
  updateBundleOnServer: (id: string, b: Partial<Bundle>) => Promise<void>;
  deleteBundleOnServer: (id: string) => Promise<void>;
  fetchPublicOrder: (id: string) => Promise<Order | null>;
  isLoading: boolean;
  authToken: string | null;
  setAuthToken: (token: string | null) => void;
  userRole: string | null;
  setUserRole: (role: string | null) => void;
}

const SizzleContext = createContext<SizzleContextType | undefined>(undefined);

export const SizzleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authToken, setAuthToken] = useState<string | null>(localStorage.getItem('sizzle_token'));
  const [userRole, setUserRole] = useState<string | null>(localStorage.getItem('sizzle_role'));

  // Load cart from LocalStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('sizzle_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart:', e);
      }
    }
  }, []);

  // Save cart to LocalStorage on changes
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('sizzle_cart', JSON.stringify(newCart));
  };

  const handleSetAuthToken = (token: string | null) => {
    setAuthToken(token);
    if (token) {
      localStorage.setItem('sizzle_token', token);
    } else {
      localStorage.removeItem('sizzle_token');
    }
  };

  const handleSetUserRole = (role: string | null) => {
    setUserRole(role);
    if (role) {
      localStorage.setItem('sizzle_role', role);
    } else {
      localStorage.removeItem('sizzle_role');
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/menu');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error('Fetch menu failed:', e);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (e) {
      console.error('Fetch categories failed:', e);
    }
  };

  const fetchOrders = async () => {
    if (!authToken) return;
    try {
      const res = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      console.error('Fetch orders failed:', e);
    }
  };

  const fetchCoupons = async () => {
    try {
      const res = await fetch('/api/coupons');
      if (res.ok) {
        const data = await res.json();
        setCoupons(data);
      }
    } catch (e) {
      console.error('Fetch coupons failed:', e);
    }
  };

  const fetchLocations = async () => {
    try {
      const res = await fetch('/api/locations');
      if (res.ok) {
        const data = await res.json();
        setLocations(data);
      }
    } catch (e) {
      console.error('Fetch locations failed:', e);
    }
  };

  const fetchBundles = async () => {
    try {
      const res = await fetch('/api/bundles');
      if (res.ok) {
        const data = await res.json();
        setBundles(data);
      }
    } catch (e) {
      console.error('Fetch bundles failed:', e);
    }
  };

  const fetchInitialData = async () => {
    try {
      const res = await fetch('/api/init');
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products);
        setCategories(data.categories);
        setCoupons(data.coupons);
        setLocations(data.locations);
        setBundles(data.bundles);
      }
    } catch (e) {
      console.error('Initial fetch failed:', e);
    }
  };


  // Setup Server-Sent Events for instant live updates
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let isMounted = true;

    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        await Promise.all([
          fetchInitialData(),
          fetchOrders()
        ]);
        
        if (isMounted) {
          setIsLoading(false);
          // Only connect to SSE AFTER initial data is successfully loaded
          // to prevent blocking the single-threaded artisan serve process.
          connectSSE();
        }
      } catch (err) {
        console.error('Initial data load failed:', err);
        if (isMounted) setIsLoading(false);
      }
    };

    const connectSSE = () => {
      if (!isMounted) return;
      
      eventSource = new EventSource('/api/events');

      eventSource.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          const { type, data } = message;

          if (type === 'MENU_UPDATED') {
            setProducts(data);
          } else if (type === 'CATEGORIES_UPDATED') {
            setCategories(data);
          } else if (type === 'ORDER_CREATED') {
            setOrders(prev => {
              if (prev.some(o => o.id === data.id)) return prev;
              return [...prev, data];
            });
            sound.playKitchenBell();
          } else if (type === 'ORDER_STATUS_CHANGED') {
            setOrders(prev => prev.map(o => o.id === data.id ? data : o));
            setCurrentOrder(prevCurrent => (prevCurrent && prevCurrent.id === data.id ? data : prevCurrent));
          } else if (type === 'COUPONS_UPDATED') {
            setCoupons(data);
          } else if (type === 'LOCATIONS_UPDATED') {
            setLocations(data);
          } else if (type === 'BUNDLES_UPDATED') {
            setBundles(data);
          }
        } catch (err) {
          console.error('Parsed SSE failure:', err);
        }
      };

      eventSource.onerror = (err) => {
        console.warn('SSE Error fallback to interval polling', err);
        if (eventSource) {
          eventSource.close();
          // Optional: Retry connection after a delay if not on artisan serve
        }
      };
    };

    loadInitialData();

    const pollInterval = setInterval(() => {
      fetchInitialData();
      fetchOrders();
    }, 10000); // 10s polling with consolidated requests to ensure stability

    return () => {
      isMounted = false;
      if (eventSource) eventSource.close();
      clearInterval(pollInterval);
    };
  }, []);

  const addToCart = (product: Product, quantity: number, instructions?: string) => {
    // Check if product exists in cart with same instructions
    const existingIndex = cart.findIndex(
      item => item.product.id === product.id && item.specialInstructions === instructions
    );

    let newCart = [...cart];
    if (existingIndex !== -1) {
      newCart[existingIndex].quantity += quantity;
    } else {
      newCart.push({ product, quantity, specialInstructions: instructions });
    }
    saveCart(newCart);
    sound.playCartAdd();
  };

  const removeFromCart = (productId: string) => {
    const newCart = cart.filter(item => item.product.id !== productId);
    saveCart(newCart);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const newCart = cart.map(item => 
      item.product.id === productId ? { ...item, quantity } : item
    );
    saveCart(newCart);
  };

  const updateCartInstructions = (productId: string, instructions: string) => {
    const newCart = cart.map(item => 
      item.product.id === productId ? { ...item, specialInstructions: instructions } : item
    );
    saveCart(newCart);
  };

  const clearCart = () => {
    saveCart([]);
  };

  const submitOrder = async (customerName: string, customerPhone?: string): Promise<Order> => {
    const subtotal = cart.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
    const tax = Number((subtotal * 0.085).toFixed(2));
    const total = Number((subtotal + tax).toFixed(2));

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName,
        customerPhone: customerPhone || '',
        items: cart,
        subtotal,
        tax,
        total
      })
    });

    const contentType = res.headers.get('content-type');
    if (!res.ok) {
      if (contentType && contentType.includes('application/json')) {
        const errData = await res.json();
        throw new Error(errData.error || 'Server rejected checkout order');
      } else {
        const text = await res.text();
        console.error('Non-JSON error response:', text);
        throw new Error(`Server error (${res.status}). Please check console for details.`);
      }
    }

    if (contentType && contentType.includes('application/json')) {
      const orderData = await res.json();
      clearCart();
      setCurrentOrder(orderData);
      sound.playOrderSuccess();
      return orderData;
    } else {
      throw new Error('Server returned an unexpected non-JSON response.');
    }
  };

  const updateOrderStatusOnServer = async (orderId: string, status: Order['status']) => {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      const updated = await res.json();
      setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
    }
  };

  const processCashierPayment = async (orderId: string, method: 'Cash' | 'Card', received: number) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const change = method === 'Cash' ? Math.max(0, received - order.total) : 0;

    const res = await fetch(`/api/orders/${orderId}/payment`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        paymentMethod: method,
        amountReceived: received,
        change: Number(change.toFixed(2))
      })
    });

    if (res.ok) {
      const updated = await res.json();
      setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
      sound.playPaymentSuccess();
    }
  };

  // Admin CRUD helper implementations
  const createProductOnServer = async (p: Partial<Product>) => {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(p)
    });
    if (res.ok) {
      await fetchProducts();
    }
  };

  const updateProductOnServer = async (id: string, p: Partial<Product>) => {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(p)
    });
    if (res.ok) {
      await fetchProducts();
    }
  };

  const deleteProductOnServer = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { 
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (res.ok) {
      await fetchProducts();
    }
  };

  const createCategoryOnServer = async (c: Partial<Category>) => {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(c)
    });
    if (res.ok) {
      await fetchCategories();
    }
  };

  const updateCategoryOnServer = async (id: string, c: Partial<Category>) => {
    const res = await fetch(`/api/categories/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(c)
    });
    if (res.ok) {
      await fetchCategories();
    }
  };

  const deleteCategoryOnServer = async (id: string) => {
    const res = await fetch(`/api/categories/${id}`, { 
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (res.ok) {
      await fetchCategories();
    }
  };

  const createOrUpdateCouponOnServer = async (code: string, discountPercent: number) => {
    const res = await fetch('/api/coupons', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ code, discountPercent })
    });
    if (res.ok) {
      await fetchCoupons();
    }
  };

  const deleteCouponOnServer = async (code: string) => {
    const res = await fetch(`/api/coupons/${code}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (res.ok) {
      await fetchCoupons();
    }
  };

  const createLocationOnServer = async (l: Partial<Location>) => {
    const res = await fetch('/api/locations', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(l)
    });
    if (res.ok) {
      await fetchLocations();
    }
  };

  const updateLocationOnServer = async (id: string, l: Partial<Location>) => {
    const res = await fetch(`/api/locations/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(l)
    });
    if (res.ok) {
      await fetchLocations();
    }
  };

  const deleteLocationOnServer = async (id: string) => {
    const res = await fetch(`/api/locations/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (res.ok) {
      await fetchLocations();
    }
  };

  const createBundleOnServer = async (b: Partial<Bundle>) => {
    const res = await fetch('/api/bundles', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(b)
    });
    if (res.ok) {
      await fetchBundles();
    }
  };

  const updateBundleOnServer = async (id: string, b: Partial<Bundle>) => {
    const res = await fetch(`/api/bundles/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(b)
    });
    if (res.ok) {
      await fetchBundles();
    }
  };

  const deleteBundleOnServer = async (id: string) => {
    const res = await fetch(`/api/bundles/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (res.ok) {
      await fetchBundles();
    }
  };
  const fetchPublicOrder = async (id: string): Promise<Order | null> => {
    try {
      const res = await fetch(`/api/orders/${id}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.error('Fetch public order failed:', e);
    }
    return null;
  };

  return (
    <SizzleContext.Provider value={{
      products,
      categories,
      orders,
      cart,
      coupons,
      locations,
      currentOrder,
      bundles,
      setCurrentOrder,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      updateCartInstructions,
      clearCart,
      submitOrder,
      updateOrderStatusOnServer,
      processCashierPayment,
      fetchProducts,
      fetchOrders,
      fetchCategories,
      fetchCoupons,
      fetchLocations,
      fetchBundles,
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
      createBundleOnServer,
      updateBundleOnServer,
      deleteBundleOnServer,
      fetchPublicOrder,
      isLoading,
      authToken,
      setAuthToken: handleSetAuthToken,
      userRole,
      setUserRole: handleSetUserRole
    }}>
      {children}
    </SizzleContext.Provider>
  );
};

export const useSizzle = () => {
  const context = useContext(SizzleContext);
  if (context === undefined) {
    throw new Error('useSizzle must be used within a SizzleProvider');
  }
  return context;
};
