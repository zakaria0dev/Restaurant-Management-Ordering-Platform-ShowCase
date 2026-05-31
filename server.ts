import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Product, Order, Category, Coupon, Location } from "./frontend/src/types.js";
import {
  initializeDatabase,
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getCoupons,
  addCoupon,
  deleteCoupon,
  getLocations,
  addLocation,
  updateLocation,
  deleteLocation,
  getOrders,
  addOrder,
  updateOrder,
  authenticateStaff,
  getStaffUsers
} from "./db.js";

// Initial coupons list
let coupons: Coupon[] = [
  { code: 'SNAPYUM30', discountPercent: 30 },
  { code: 'SIZZLE50', discountPercent: 50 },
  { code: 'FREETREAT', discountPercent: 15 },
];

// Initial locations list
let locations: Location[] = [
  {
    id: 'downtown',
    name: 'Sizzle & Snap Downtown (Austin Flagship)',
    address: '101 Sizzle Boulevard, Suite A, Austin, TX 78701',
    hours: 'Open Daily: 10:30 AM – 11:00 PM',
    distance: '0.4 MI',
    mapUrl: 'https://maps.app.goo.gl/Uu8NBsVQxEtSWBpE7',
    isOpen: true
  },
  {
    id: 'north',
    name: 'Sizzle & Snap North Kiosk',
    address: '4502 Burnet Road, Austin, TX 78756',
    hours: 'Open Daily: 11:00 AM – 10:00 PM',
    distance: '3.8 MI',
    mapUrl: 'https://maps.app.goo.gl/Uu8NBsVQxEtSWBpE7',
    isOpen: true
  },
  {
    id: 'south',
    name: 'South Congress Snap Zone',
    address: '1601 South Congress Ave, Austin, TX 78704',
    hours: 'Open Daily: 10:30 AM – Midnight',
    distance: '1.9 MI',
    mapUrl: 'https://maps.app.goo.gl/Uu8NBsVQxEtSWBpE7',
    isOpen: true
  }
];

// Initial categories
let categories: Category[] = [
  { id: 'burgers', name: 'Burgers', icon: 'lunch_dining', active: true },
  { id: 'sides', name: 'Sides', icon: 'fastfood', active: true },
  { id: 'drinks', name: 'Drinks', icon: 'local_drink', active: true },
  { id: 'desserts', name: 'Desserts', icon: 'icecream', active: true },
  { id: 'combos', name: 'Combos', icon: 'layers', active: true },
];

// Initial products matching exactly the premium brands & photos
let products: Product[] = [
  {
    id: '1',
    name: 'Double Smash Burger',
    description: 'Two crispy-edged beef patties, melted American cheese, signature Sizzle sauce on a toasted brioche bun.',
    price: 12.99,
    category_id: 'burgers',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7LmIOyd2eDxLtUEtc6JMwy_OdR3IE6L3mp4wlAOgUQTSSf8OPfv0cjFJ6UPppGsg0iyuHZsI9wmAfs7B2eYkg-YMoyMCg8alle2OgJOScZsSucAs-0tl1QgG7UywV7ywbYq-bDSBIe0MxKTXAPg95Kkry_tMFlyJea7ddWNHiGqwDghxmYMcytBOdtiZHyNErl3mgRKZ0dHsm77YPY9iBItTpAztDiSAK5uLX8xo-8EkHlmvI0W6F0mhCR0yhjJ9s8SK8qv2lYltH',
    stock: 25,
    low_stock_threshold: 4,
    active: true
  },
  {
    id: '2',
    name: 'Spicy Snap Chicken',
    description: 'Crispy buttermilk fried chicken breast, fiery snap glaze, pickles, and creamy mayonnaise on a glossy bun.',
    price: 10.49,
    category_id: 'burgers',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD_1GgCf6JSOnYh-igNvjgx4_RWKoJaNaicp7y2jtPBFp3PmP-RidSFiMgOsf1JBfyJstrQBWWIQ76ellYmNG0-eMQXUZ74-KcZgzbeYDMZsMjc3neqqyNkbkENM0Hg6JO8jlShlzetxs2tF-0SftGIwmo3hcskksjk1wALwTPo06MZ72a5M14nkoBXQfI5SVfWy6ZD3thXPW0UFywjlomvYcc6_1ayc3-IQX9_Of6egD9l06SPRhCZUimT8s_xb2wipdAEN7i1VWnX',
    stock: 8,
    low_stock_threshold: 3,
    active: true
  },
  {
    id: '3',
    name: 'Truffle Mushroom Swiss',
    description: 'A gourmet patty smothered in rich sautéed wild mushrooms, melted Swiss cheese, and luxurious truffle aioli.',
    price: 14.99,
    category_id: 'burgers',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBGb4CaKd4EP0eDElzRlhi-bxWWItd8ZYDhUe5HWoGIs5EqUzdMFLdoZxBI5qd8EgzSjYYGe4k3WDw90d90slDDu4vvXQkocDk90NlD51NYDaOi8HkACZlWkmr5EEnULaEEsP6m_ISANmEf0MUB9a9kNvsBjsb7vLVeHVvW4iBDod4a8JGGb1FTSuwoMzHHNbV0TfS9j7DWkqlK05gyHo1VPz_My7OugKZhoY2EJkvh_6HmpPXIKzo8a-yMY8Q5yU75rLLEVTt0ClsO',
    stock: 0,
    low_stock_threshold: 2,
    active: true
  },
  {
    id: '4',
    name: 'Bacon BBQ Crunch',
    description: 'Smoky thick-cut bacon, golden crispy onion rings, cheddar cheese, and house-made tangy BBQ sauce.',
    price: 13.49,
    category_id: 'burgers',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCWzcg3bXJn2el8tVTjhYVEgVGGvF86UYaLrE0jYv3fBDizBGn2G4vCsBaIa0mCHI1yEuPi88xOiNtbqURYD8ssiE3wZk9xFgqd0eh9InKynT5ottGzSjSVudaT7VOotiuLZT9-jsfbSl6avFpZQ11BYCF5bh_HoDHVJDm1nkvhe8hc5LDOsFVbTYR3D88vq7JP6Rk2ejd6e-ioYkVKY2gBPEFv8d94n8nU9T0aL5qjs4LP1d0WkTTDMSlz6JbcbFSkiZ8uTDeUq7oM',
    stock: 22,
    low_stock_threshold: 3,
    active: true
  },
  {
    id: '5',
    name: 'The Sizzle Signature Double',
    description: 'Gourmet smashed beef patties, house custom pickles, cheddar, special herbs and Sizzle sauce.',
    price: 14.99,
    category_id: 'burgers',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAoWZQl4IIeauJUWpWtWzaLAwL_26oBDjzhs7dTDBt5nxvW9Fdiep_5z1JJvG-iVHD119aqaB4y8Ba3A1saNR3gfSfvm7Fp7wivh8KZkp6ogFVRQMzQSVB2lOXDkMlhxIngNBBZYBYUYIE6RXAuog87Jrhz11Z8GQhoeZalQSiNcomOpkgmDIqgKbYHWsBIvj4VnhaCcy4X1X9O92CetnkJKytlG6Ns3zhBijUQUezCXsQtNz_mfjeO8V89BRZn_ZdmCnvIGavyr7sZ',
    stock: 12,
    low_stock_threshold: 3,
    active: true
  },
  {
    id: '6',
    name: 'Crispy Cajun Fries',
    description: 'Thick-cut golden crinkle fries heavily dusted with Louisiana spices and signature cajun seasoning.',
    price: 4.99,
    category_id: 'sides',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAE3NNAm5vBSKpkxGg2AJ2Vdf3TQ0eyBWI_em9orWKYImrx2MOX_3XYaacizA1w3a1n9Han8Qj-WwTeyfdeHhUYTgPrbqJm9CI0aAVOBWh6Col4RZYZyb0tw9SMQSkgSG3IxtUAXmUqpe7I_eBxGm0XBW3P408i0B6guINTAygK7wVFZtiorzmTWIy68b0G4I4bFPczLWxmf3GUYgF3WMpY2hz1FiU-yqdT-E9S0Ab4rt2ClLPiWKCZc5mvYoNp2z4UFe2u9-wfdxZA',
    stock: 40,
    low_stock_threshold: 6,
    active: true
  },
  {
    id: '7',
    name: 'Loaded Fries',
    description: 'Crunchy golden fries covered in our rich house-crafted cheese sauce and premium jalapeño bits.',
    price: 6.75,
    category_id: 'sides',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBHo5QOgRbmHHzeku48d1J2E1LytBVEJ0awLoglD93WpwHBcFflZiMkEQpvaQsahHGs9Y-pT-IIZYflncHbo8-evtUHYgaJoZq1rZQfmV8auxy3wM-3VPVmYmzhOLz7Ck9QAegm2gQQZH5bA6zOyt_6Nl52YIpOid17b0ddKjC2LamWmSoMeDStpB7R5Kdp04_CrVKhRqtgV6A9ha4U7CfCT1lwTNsB5yJz5qPin9C_mgs8L4KyEYz1qpHIdl0Vz0Qd-CgvSNKOhIL7',
    stock: 18,
    low_stock_threshold: 5,
    active: true
  },
  {
    id: '9',
    name: 'Pure Craft Soda',
    description: 'Cold, fizzy craft cane-sugar cola prepared in-house with standard herbal notes and fresh zest.',
    price: 2.99,
    category_id: 'drinks',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80',
    stock: 50,
    low_stock_threshold: 8,
    active: true
  },
  {
    id: '10',
    name: 'Vanilla Milkshake',
    description: 'Thick, real bean vanilla ice cream milkshake hand-spun with fresh dairy whipped cream on top.',
    price: 4.50,
    category_id: 'drinks',
    image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80',
    stock: 15,
    low_stock_threshold: 3,
    active: true
  },
  {
    id: '15',
    name: 'Strawberry Lemonade',
    description: 'Sweet and tart lemon squeeze with pureed fresh strawberries and local fresh mint leaves.',
    price: 3.49,
    category_id: 'drinks',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
    stock: 25,
    low_stock_threshold: 4,
    active: true
  },
  {
    id: '16',
    name: 'Iced Caramel Macchiato',
    description: 'Freshly extracted house espresso with cold milk and sweet ribbons of creamy home-made caramel.',
    price: 4.89,
    category_id: 'drinks',
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
    stock: 20,
    low_stock_threshold: 4,
    active: true
  },
  {
    id: '17',
    name: 'Double Chocolate Shake',
    description: 'Spun with rich Dutch cocoa, dark chocolate fudge pieces, and thick vanilla-bean ice cream glaze.',
    price: 4.75,
    category_id: 'drinks',
    image: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80',
    stock: 18,
    low_stock_threshold: 3,
    active: true
  },
  {
    id: '11',
    name: 'Hot Fudge Sundae',
    description: 'Creamy soft serve topped with warm gourmet Belgian chocolate fudge and toasted chopped peanuts.',
    price: 3.99,
    category_id: 'desserts',
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80',
    stock: 22,
    low_stock_threshold: 4,
    active: true
  },
  {
    id: '12',
    name: 'Apple Pie Turnover',
    description: 'Flaky puffy pastry turnover filled with spiced sweet cinnamon apples, baked crisp and served warm.',
    price: 2.49,
    category_id: 'desserts',
    image: 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80',
    stock: 3,
    low_stock_threshold: 5,
    active: true
  },
  {
    id: '18',
    name: 'Oreo Cheesecake Slice',
    description: 'A rich, velvety cream cheese filling loaded with crushed Oreo cookies on a buttery chocolate cookie crust.',
    price: 5.99,
    category_id: 'desserts',
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80',
    stock: 12,
    low_stock_threshold: 2,
    active: true
  },
  {
    id: '19',
    name: 'Cinnamon Sugar Churros',
    description: 'Golden crispy Mexican pastries dusted with fine cinnamon-sugar, served with warm premium dulce de leche dip.',
    price: 4.29,
    category_id: 'desserts',
    image: 'https://images.unsplash.com/photo-1561570183-fdeb881b2bfb?auto=format&fit=crop&w=600&q=80',
    stock: 18,
    low_stock_threshold: 3,
    active: true
  },
  {
    id: '20',
    name: 'Warm Fudgy Brownie',
    description: 'Soft, chewy gourmet chocolate fudge brownie served hot out of the kitchen with chocolate drizzle.',
    price: 4.50,
    category_id: 'desserts',
    image: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=600&q=80',
    stock: 24,
    low_stock_threshold: 4,
    active: true
  },
  {
    id: '13',
    name: 'The Sizzle Combo Pack',
    description: 'Double Smash Burger, Crispy Cajun Fries, and a standard Pure Craft Soda. The perfect trifecta.',
    price: 18.99,
    category_id: 'combos',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
    stock: 14,
    low_stock_threshold: 3,
    active: true
  },
  {
    id: '21',
    name: 'Spicy Chicken Burger Combo',
    description: 'Spicy Snap Chicken, Crispy Cajun Fries, and an Ice-Cold Soda of choice.',
    price: 15.99,
    category_id: 'combos',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
    stock: 15,
    low_stock_threshold: 3,
    active: true
  },
  {
    id: '22',
    name: 'Truffle Burger Meal Box',
    description: 'Truffle Mushroom Swiss Burger, Loaded Cheesy Fries, and any spun Premium Milkshake.',
    price: 21.49,
    category_id: 'combos',
    image: 'https://images.unsplash.com/photo-1521305916504-4a1121188589?auto=format&fit=crop&w=600&q=80',
    stock: 10,
    low_stock_threshold: 2,
    active: true
  },
  {
    id: '23',
    name: 'Bacon BBQ Feast',
    description: 'Bacon BBQ Crunch Burger, Loaded Fries, and an espresso-fueled iced macchiato.',
    price: 19.99,
    category_id: 'combos',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
    stock: 12,
    low_stock_threshold: 3,
    active: true
  }
];

// Initial preloaded orders so the dashboard has rich contents instantly
let orders: Order[] = [
  {
    id: '401',
    customerName: 'Marcus Aurelius',
    items: [
      { product: products[0], quantity: 1, specialInstructions: 'No onions, extra sauce' },
      { product: products[5], quantity: 1 }
    ],
    subtotal: 17.98,
    tax: 1.53,
    total: 19.51,
    status: 'Completed',
    paymentMethod: 'Card',
    amountReceived: 19.51,
    change: 0,
    createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    prepTimeMinutes: 0
  },
  {
    id: '402',
    customerName: 'Tamara T.',
    items: [
      { product: products[0], quantity: 2, specialInstructions: 'No onions' },
      { product: products[6], quantity: 1, specialInstructions: 'Extra cheese' }
    ],
    subtotal: 32.73,
    tax: 2.78,
    total: 35.51,
    status: 'In Preparation',
    createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    prepTimeMinutes: 12
  },
  {
    id: '403',
    customerName: 'John Doe',
    items: [
      { product: products[1], quantity: 1, specialInstructions: 'Extra pickles' },
      { product: products[5], quantity: 2 }
    ],
    subtotal: 20.47,
    tax: 1.74,
    total: 22.21,
    status: 'Waiting for Payment',
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    prepTimeMinutes: 15
  },
  {
    id: '404',
    customerName: 'Helena Smith',
    items: [
      { product: products[3], quantity: 1 }
    ],
    subtotal: 13.49,
    tax: 1.15,
    total: 14.64,
    status: 'Ready for Pickup',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    prepTimeMinutes: 0
  }
];

// Simple state tracking for SSE connections
let eventSubscribers: any[] = [];

function notifySubscribers(type: string, data: any) {
  eventSubscribers.forEach((res) => {
    try {
      res.write(`data: ${JSON.stringify({ type, data })}\n\n`);
    } catch (e) {
      console.error('Error writing to client:', e);
    }
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Database on boot
  await initializeDatabase(categories, products, coupons, locations, orders);

  app.use(express.json());

  // 1. EVENT SSE (Server-Sent Events) Route
  app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    eventSubscribers.push(res);

    req.on('close', () => {
      eventSubscribers = eventSubscribers.filter(c => c !== res);
    });
  });

  // 1.5. STAFF USERS endpoints
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
      }
      const user = await authenticateStaff(username.trim(), password.trim());
      if (user) {
        res.json({ success: true, user });
      } else {
        res.status(401).json({ success: false, error: 'Incorrect username or password.' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Authentication internal server error' });
    }
  });

  app.get('/api/staff', async (req, res) => {
    try {
      const staff = await getStaffUsers();
      res.json(staff);
    } catch (err) {
      res.status(500).json({ error: 'Could not fetch active staff users' });
    }
  });

  // 2. PRODUCTS / MENU endpoints
  app.get('/api/menu', async (req, res) => {
    try {
      const dbProducts = await getProducts();
      res.json(dbProducts);
    } catch (err) {
      res.status(500).json({ error: 'Could not fetch menu' });
    }
  });

  app.post('/api/products', async (req, res) => {
    try {
      const newProduct: Product = {
        id: String(Date.now()),
        name: req.body.name,
        description: req.body.description,
        price: Number(req.body.price) || 0,
        category_id: req.body.category || 'burgers',
        image: req.body.image || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        stock: Number(req.body.stock) || 0,
        low_stock_threshold: Number(req.body.lowStockThreshold) || 3,
        active: req.body.active !== undefined ? req.body.active : true
      };
      await addProduct(newProduct);
      const dbProducts = await getProducts();
      notifySubscribers('MENU_UPDATED', dbProducts);
      res.json(newProduct);
    } catch (err) {
      res.status(500).json({ error: 'Could not create product' });
    }
  });

  app.put('/api/products/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updated = await updateProduct(id, req.body);
      if (updated) {
        const dbProducts = await getProducts();
        notifySubscribers('MENU_UPDATED', dbProducts);
        res.json(updated);
      } else {
        res.status(404).json({ error: 'Product not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Could not update product' });
    }
  });

  app.delete('/api/products/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const success = await deleteProduct(id);
      if (success) {
        const dbProducts = await getProducts();
        notifySubscribers('MENU_UPDATED', dbProducts);
        res.json({ success: true });
      } else {
        res.status(404).json({ error: 'Product not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Could not delete product' });
    }
  });

  // 3. CATEGORIES CRUD
  app.get('/api/categories', async (req, res) => {
    try {
      const dbCategories = await getCategories();
      res.json(dbCategories);
    } catch (err) {
      res.status(500).json({ error: 'Could not fetch categories' });
    }
  });

  app.post('/api/categories', async (req, res) => {
    try {
      const newCat: Category = {
        id: req.body.id,
        name: req.body.name,
        icon: req.body.icon || 'fastfood',
        active: req.body.active !== undefined ? req.body.active : true
      };
      await addCategory(newCat);
      const dbCategories = await getCategories();
      notifySubscribers('CATEGORIES_UPDATED', dbCategories);
      res.json(newCat);
    } catch (err) {
      res.status(500).json({ error: 'Could not create category' });
    }
  });

  app.put('/api/categories/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updated = await updateCategory(id, req.body);
      if (updated) {
        const dbCategories = await getCategories();
        notifySubscribers('CATEGORIES_UPDATED', dbCategories);
        res.json(updated);
      } else {
        res.status(404).json({ error: 'Category not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Could not update category' });
    }
  });

  app.delete('/api/categories/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const success = await deleteCategory(id);
      if (success) {
        const dbCategories = await getCategories();
        notifySubscribers('CATEGORIES_UPDATED', dbCategories);
        res.json({ success: true });
      } else {
        res.status(404).json({ error: 'Category not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Could not delete category' });
    }
  });

  // 4. ORDERS CRUD
  app.get('/api/orders', async (req, res) => {
    try {
      const dbOrders = await getOrders();
      res.json(dbOrders);
    } catch (err) {
      res.status(500).json({ error: 'Could not fetch orders' });
    }
  });

  app.get('/api/orders/:id', async (req, res) => {
    try {
      const dbOrders = await getOrders();
      const order = dbOrders.find(o => o.id === req.params.id);
      if (order) {
        res.json(order);
      } else {
        res.status(404).json({ error: 'Order not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Could not fetch order' });
    }
  });

  app.post('/api/orders', async (req, res) => {
    try {
      const { customerName, customerPhone, items, subtotal, tax, total } = req.body;
      const dbProducts = await getProducts();
      
      // Check stock before checkout
      for (const item of items) {
        const prod = dbProducts.find(p => p.id === item.product.id);
        if (prod) {
          if (prod.stock < item.quantity) {
            return res.status(400).json({ error: `Not enough stock for ${prod.name}. Only ${prod.stock} left.` });
          }
        }
      }

      // Deduct stock in DB
      for (const item of items) {
        const prod = dbProducts.find(p => p.id === item.product.id);
        if (prod) {
          await updateProduct(prod.id, { stock: prod.stock - item.quantity });
        }
      }

      // Generate numeric incremental order number
      const dbOrders = await getOrders();
      const maxId = dbOrders.reduce((max, o) => Math.max(max, parseInt(o.id) || 0), 400);
      const newId = String(maxId + 1);

      const newOrder: Order = {
        id: newId,
        customerName: customerName || 'Valued Customer',
        customerPhone: customerPhone || '',
        items: items,
        subtotal: Number(subtotal),
        tax: Number(tax),
        total: Number(total),
        status: 'Waiting for Payment', // Default to payment stage matching McDonald's desk checkout / card slide
        createdAt: new Date().toISOString(),
        prepTimeMinutes: 12 // Standard mock
      };

      await addOrder(newOrder);
      
      // Fetch fresh data for broadcasts
      const latestProducts = await getProducts();

      notifySubscribers('ORDER_CREATED', newOrder);
      notifySubscribers('MENU_UPDATED', latestProducts); // Broadcast stock update
      res.json(newOrder);
    } catch (err) {
      console.error('Order creation failure', err);
      res.status(500).json({ error: 'Could not create order' });
    }
  });

  // Update order status (Kitchen dashboard drag/drop or explicit actions)
  app.put('/api/orders/:id/status', async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      let prepTimeMinutes = 12;
      if (status === 'Paid') {
        prepTimeMinutes = 12;
      } else if (status === 'In Preparation') {
        prepTimeMinutes = 8;
      } else {
        prepTimeMinutes = 0;
      }

      const updated = await updateOrder(id, { status, prepTimeMinutes });
      if (updated) {
        notifySubscribers('ORDER_STATUS_CHANGED', updated);
        res.json(updated);
      } else {
        res.status(404).json({ error: 'Order not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Could not update order status' });
    }
  });

  // Process manual cashier payment
  app.put('/api/orders/:id/payment', async (req, res) => {
    try {
      const { id } = req.params;
      const { paymentMethod, amountReceived, change } = req.body;
      
      const updated = await updateOrder(id, {
        status: 'Paid',
        paymentMethod,
        amountReceived: Number(amountReceived),
        change: Number(change),
        prepTimeMinutes: 12
      });

      if (updated) {
        notifySubscribers('ORDER_STATUS_CHANGED', updated);
        res.json(updated);
      } else {
        res.status(404).json({ error: 'Order not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Could not update order payment info' });
    }
  });

  // 5. COUPON CODE endpoints
  app.get('/api/coupons', async (req, res) => {
    try {
      const dbCoupons = await getCoupons();
      res.json(dbCoupons);
    } catch (err) {
      res.status(500).json({ error: 'Could not fetch coupons' });
    }
  });

  app.post('/api/coupons', async (req, res) => {
    try {
      const { code, discountPercent } = req.body;
      if (!code || isNaN(Number(discountPercent))) {
        return res.status(400).json({ error: 'Valid coupon code and discount percentage are required' });
      }
      const cleanCode = code.toUpperCase().trim();
      
      const dbCoupons = await getCoupons();
      const existing = dbCoupons.find(c => c.code === cleanCode);
      if (existing) {
        // Since we insert or duplicate, we delete and add or update. In db helper addCoupon actually inserts. Let's make it insert/delete
        await deleteCoupon(cleanCode);
      }
      await addCoupon({ code: cleanCode, discountPercent: Number(discountPercent) });
      
      const updatedCoupons = await getCoupons();
      notifySubscribers('COUPONS_UPDATED', updatedCoupons);
      res.json(updatedCoupons);
    } catch (err) {
      res.status(500).json({ error: 'Could not create or update coupon' });
    }
  });

  app.delete('/api/coupons/:code', async (req, res) => {
    try {
      const { code } = req.params;
      const cleanCode = code.toUpperCase().trim();
      const success = await deleteCoupon(cleanCode);
      if (success) {
        const updatedCoupons = await getCoupons();
        notifySubscribers('COUPONS_UPDATED', updatedCoupons);
        res.json({ success: true });
      } else {
        res.status(404).json({ error: 'Coupon not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Could not delete coupon' });
    }
  });

  // 6. LOCATIONS endpoints
  app.get('/api/locations', async (req, res) => {
    try {
      const dbLocations = await getLocations();
      res.json(dbLocations);
    } catch (err) {
      res.status(500).json({ error: 'Could not fetch locations' });
    }
  });

  app.post('/api/locations', async (req, res) => {
    try {
      const { name, address, hours, distance, mapUrl, isOpen } = req.body;
      if (!name || !address) {
        return res.status(400).json({ error: 'Location name and address are required' });
      }
      const newLoc: Location = {
        id: String(Date.now()),
        name,
        address,
        hours: hours || 'Open Daily: 10:30 AM – 11:00 PM',
        distance: distance || '1.0 MI',
        mapUrl: mapUrl || 'https://maps.app.goo.gl/Uu8NBsVQxEtSWBpE7',
        isOpen: isOpen !== undefined ? isOpen : true
      };
      await addLocation(newLoc);
      const dbLocations = await getLocations();
      notifySubscribers('LOCATIONS_UPDATED', dbLocations);
      res.json(newLoc);
    } catch (err) {
      res.status(500).json({ error: 'Could not create location' });
    }
  });

  app.put('/api/locations/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updated = await updateLocation(id, req.body);
      if (updated) {
        const dbLocations = await getLocations();
        notifySubscribers('LOCATIONS_UPDATED', dbLocations);
        res.json(updated);
      } else {
        res.status(404).json({ error: 'Location not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Could not update location' });
    }
  });

  app.delete('/api/locations/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const success = await deleteLocation(id);
      if (success) {
        const dbLocations = await getLocations();
        notifySubscribers('LOCATIONS_UPDATED', dbLocations);
        res.json({ success: true });
      } else {
        res.status(404).json({ error: 'Location not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Could not delete location' });
    }
  });

  // Vite development or static distribution setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
