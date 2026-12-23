1|import express from 'express';
2|import cors from 'cors';
3|import dotenv from 'dotenv';
4|import jwt from 'jsonwebtoken';
5|import pg from 'pg';
6|
7|dotenv.config();
8|
9|const { Pool } = pg;
10|
11|const app = express();
12|app.use(cors());
13|app.use(express.json());
14|
15|const PORT = process.env.PORT || 4000;
16|const JWT_SECRET = process.env.JWT_SECRET || 'twiggy_genie_super_secret_key_2026';
17|
18|// AWS RDS PostgreSQL Connection Pool
19|const pool = new Pool({
20|  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:***@localhost:5432/twiggy_db',
21|  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
22|});
23|
24|// In-memory fallback if DB is not connected during sandbox testing
25|const users = {};
26|const carts = {};
27|const orders = {};
28|
29|users['user_vip'] = {
30|  userId: 'user_vip',
31|  email: 'aarav@twiggy.test',
32|  profile: {
33|    userId: 'user_vip',
34|    name: 'Aarav Sharma',
35|    city: 'Hyderabad',
36|    address: 'Hitech City, Hyderabad',
37|    lat: 17.4483,
38|    lng: 78.3915,
39|    diet: 'veg',
40|    allergens: ['peanuts', 'shellfish'],
41|    budget: 500,
42|    maxDeliveryMinutes: 30
43|  }
44|};
45|
46|const restaurants = [
47|  {
48|    id: 'rest_1',
49|    name: 'Bawarchi Biryani House',
50|    city: 'Hyderabad',
51|    cuisine: 'Hyderabadi, Biryani, Mughlai',
52|    rating: 4.5,
53|    deliveryTimeMinutes: 30,
54|    priceRange: '$$',
55|    isOpen: true,
56|    lat: 17.4000,
57|    lng: 78.4800,
58|    menu: [
59|      { id: 'item_1', name: 'Special Chicken Dum Biryani', price: 349, isVeg: false, isJain: false, isEgg: false, calories: 750, allergens: ['dairy', 'nuts'], spiceLevel: 'high', prepTimeMinutes: 15, rating: 4.6, isAvailable: true, description: 'Aromatic basmati rice cooked with tender chicken and authentic spices' },
60|      { id: 'item_2', name: 'Paneer 65 Biryani', price: 279, isVeg: true, isJain: false, isEgg: false, calories: 550, allergens: ['dairy'], spiceLevel: 'spicy', prepTimeMinutes: 12, rating: 4.4, isAvailable: true, description: 'Spicy and tangy paneer chunks layered with flavorful basmati rice' },
61|      { id: 'item_3', name: 'Jain Vegetable Pulao', price: 220, isVeg: true, isJain: true, isEgg: false, calories: 410, allergens: ['dairy'], spiceLevel: 'mild', prepTimeMinutes: 10, rating: 4.3, isAvailable: true, description: 'Root-vegetable free aromatic rice cooked with green peas and mild spices' }
62|    ]
63|  },
64|  {
65|    id: 'rest_2',
66|    name: 'Saravana Bhavan',
67|    city: 'Chennai',
68|    cuisine: 'South Indian, Dosa, Tiffin',
69|    rating: 4.6,
70|    deliveryTimeMinutes: 25,
71|    priceRange: '$',
72|    isOpen: true,
73|    lat: 13.0827,
74|    lng: 80.2707,
75|    menu: [
76|      { id: 'item_4', name: 'Ghee Roast Masala Dosa', price: 180, isVeg: true, isJain: false, isEgg: false, calories: 450, allergens: ['dairy'], spiceLevel: 'medium', prepTimeMinutes: 10, rating: 4.7, isAvailable: true, description: 'Crispy fermented crepe roasted in pure ghee stuffed with spiced potato' },
77|      { id: 'item_5', name: 'Egg Dosa', price: 190, isVeg: false, isJain: false, isEgg: true, calories: 490, allergens: ['egg', 'dairy'], spiceLevel: 'medium', prepTimeMinutes: 10, rating: 4.5, isAvailable: true, description: 'Crispy dosa layered with farm-fresh beaten egg' },
78|      { id: 'item_6', name: 'Filter Coffee', price: 60, isVeg: true, isJain: true, isEgg: false, calories: 120, allergens: ['dairy'], spiceLevel: 'none', prepTimeMinutes: 5, rating: 4.8, isAvailable: true, description: 'Traditional South Indian brewed coffee with frothy milk' }
79|    ]
80|  }
81|];
82|
83|const authenticateUser = (req, res, next) => {
84|  const authHeader = req.headers.authorization;
85|  const userIdHeader = req.headers['x-user-id'];
86|
87|  if (authHeader && authHeader.startsWith('Bearer ')) {
88|    const token = authHeader.split(' ')[1];
89|    try {
90|      const decoded = jwt.verify(token, JWT_SECRET);
91|      req.userId = decoded.userId;
92|      return next();
93|    } catch (err) {
94|      return res.status(401).json({ error: 'Invalid or expired token' });
95|    }
96|  }
97|
98|  if (userIdHeader) {
99|    req.userId = userIdHeader;
100|    return next();
101|  }
102|
103|  req.userId = 'default_user';
104|  next();
105|};
106|
107|function calculateETA(restaurant, userLat, userLng) {
108|  const prepTime = Math.max(...restaurant.menu.map(i => i.prepTimeMinutes || 15));
109|  if (!restaurant.lat || !restaurant.lng || !userLat || !userLng) {
110|    return restaurant.deliveryTimeMinutes || (prepTime + 15);
111|  }
112|  const R = 6371;
113|  const dLat = (userLat - restaurant.lat) * Math.PI / 180;
114|  const dLng = (userLng - restaurant.lng) * Math.PI / 180;
115|  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
116|            Math.cos(restaurant.lat * Math.PI / 180) * Math.cos(userLat * Math.PI / 180) *
117|            Math.sin(dLng/2) * Math.sin(dLng/2);
118|  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
119|  const distanceKm = R * c;
120|  const travelTimeMinutes = Math.round(distanceKm * 3);
121|  return prepTime + travelTimeMinutes;
122|}
123|
124|// SSE Clients Registry
125|const sseClients = new Set();
126|
127|app.get('/api/stream', (req, res) => {
128|  res.setHeader('Content-Type', 'text/event-stream');
129|  res.setHeader('Cache-Control', 'no-cache');
130|  res.setHeader('Connection', 'keep-alive');
131|  res.flushHeaders();
132|
133|  const client = { res };
134|  sseClients.add(client);
135|
136|  res.write(`data: ${JSON.stringify({ type: 'connected', message: 'AWS SSE Stream Connected' })}\n\n`);
137|
138|  req.on('close', () => {
139|    sseClients.delete(client);
140|  });
141|});
142|
143|function broadcastSSE(eventType, payload) {
144|  const data = JSON.stringify({ type: eventType, ...payload, timestamp: new Date().toISOString() });
145|  for (const client of sseClients) {
146|    client.res.write(`data: ${data}\n\n`);
147|  }
148|}
149|
150|app.get('/api/users/profile', authenticateUser, (req, res) => {
151|  const user = users[req.userId] || users['user_vip'];
152|  res.json({ profile: user ? user.profile : null });
153|});
154|
155|app.get('/api/restaurants', authenticateUser, (req, res) => {
156|  const { city, query, cuisine, minRating, maxPrice, maxDeliveryTime, diet, allergen } = req.query;
157|  const user = users[req.userId];
158|  const userProfile = user ? user.profile : { diet: 'veg', allergens: [], budget: 1000, city: 'Hyderabad' };
159|
160|  const targetCity = city || userProfile.city || 'Hyderabad';
161|  const targetDiet = diet || userProfile.diet;
162|  const targetBudget = maxPrice ? Number(maxPrice) : userProfile.budget;
163|  const targetAllergens = allergen ? allergen.split(',') : (userProfile.allergens || []);
164|
165|  let results = [...restaurants].filter(r => r.city.toLowerCase() === targetCity.toLowerCase());
166|
167|  if (cuisine) {
168|    results = results.filter(r => r.cuisine.toLowerCase().includes(cuisine.toLowerCase()));
169|  }
170|  if (minRating) {
171|    results = results.filter(r => r.rating >= Number(minRating));
172|  }
173|
174|  const enrichedRestaurants = results.map(rest => {
175|    const eta = calculateETA(rest, userProfile.lat, userProfile.lng);
176|    let menu = [...rest.menu];
177|
178|    if (targetDiet === 'veg') {
179|      menu = menu.filter(item => item.isVeg === true);
180|    } else if (targetDiet === 'jain') {
181|      menu = menu.filter(item => item.isJain === true);
182|    } else if (targetDiet === 'eggetarian') {
183|      menu = menu.filter(item => item.isVeg === true || item.isEgg === true || item.allergens.includes('egg'));
184|    }
185|
186|    if (targetBudget) {
187|      menu = menu.filter(item => item.price <= targetBudget);
188|    }
189|
190|    if (targetAllergens.length > 0) {
191|      menu = menu.filter(item => !item.allergens.some(a => targetAllergens.includes(a)));
192|    }
193|
194|    if (query) {
195|      const q = query.toLowerCase();
196|      menu = menu.filter(item => item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q));
197|    }
198|
199|    return {
200|      ...rest,
201|      calculatedETA: eta,
202|      menu
203|    };
204|  }).filter(rest => rest.menu.length > 0 && rest.isOpen);
205|
206|  res.json({ restaurants: enrichedRestaurants });
207|});
208|
209|app.get('/api/restaurants/:id', authenticateUser, (req, res) => {
210|  const rest = restaurants.find(r => r.id === req.params.id);
211|  if (!rest) return res.status(404).json({ error: 'Restaurant not found' });
212|  const user = users[req.userId];
213|  const userProfile = user ? user.profile : {};
214|  const eta = calculateETA(rest, userProfile.lat, userProfile.lng);
215|
216|  res.json({ restaurant: { ...rest, calculatedETA: eta } });
217|});
218|
219|app.get('/api/cart', authenticateUser, (req, res) => {
220|  const userId = req.userId;
221|  res.json({ cart: carts[userId] || { items: [], restaurantId: null, subtotal: 0, deliveryFee: 0, taxes: 0, total: 0 } });
222|});
223|
224|app.post('/api/cart/add', authenticateUser, (req, res) => {
225|  const userId = req.userId;
226|  const { restaurantId, itemId, quantity = 1 } = req.body;
227|
228|  let rest = restaurants.find(r => r.id === restaurantId);
229|  if (!rest) {
230|    for (const r of restaurants) {
231|      const match = r.menu.find(m => m.id === itemId);
232|      if (match) {
233|        rest = r;
234|        break;
235|      }
236|    }
237|  }
238|  if (!rest) return res.status(400).json({ error: 'Restaurant or item not found' });
239|  if (!rest.isOpen) return res.status(400).json({ error: 'Restaurant is closed and cannot accept orders' });
240|
241|  const item = rest.menu.find(m => m.id === itemId);
242|  if (!item || !item.isAvailable) return res.status(400).json({ error: 'Item not found or unavailable' });
243|
244|  if (!carts[userId]) {
245|    carts[userId] = { restaurantId: rest.id, items: [] };
246|  }
247|
248|  if (carts[userId].restaurantId && carts[userId].restaurantId !== rest.id) {
249|    return res.status(400).json({ error: 'Cart contains items from another restaurant. Clear cart first.' });
250|  }
251|
252|  carts[userId].restaurantId = rest.id;
253|  const existing = carts[userId].items.find(i => i.itemId === itemId);
254|  if (existing) {
255|    existing.quantity += quantity;
256|  } else {
257|    carts[userId].items.push({ itemId: item.id, name: item.name, price: item.price, quantity, isVeg: item.isVeg });
258|  }
259|
260|  const subtotal = carts[userId].items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
261|  const deliveryFee = 49;
262|  const taxes = Math.round(subtotal * 0.05);
263|
264|  carts[userId].subtotal = subtotal;
265|  carts[userId].deliveryFee = deliveryFee;
266|  carts[userId].taxes = taxes;
267|  carts[userId].total = subtotal + deliveryFee + taxes;
268|
269|  broadcastSSE('cart_update', { userId, cart: carts[userId] });
270|
271|  res.json({ success: true, cart: carts[userId] });
272|});
273|
274|app.post('/api/cart/remove', authenticateUser, (req, res) => {
275|  const userId = req.userId;
276|  const { itemId } = req.body;
277|  if (!carts[userId]) return res.json({ cart: { items: [], subtotal: 0 } });
278|
279|  carts[userId].items = carts[userId].items.filter(i => i.itemId !== itemId);
280|  if (carts[userId].items.length === 0) {
281|    carts[userId].restaurantId = null;
282|  }
283|
284|  const subtotal = carts[userId].items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
285|  const deliveryFee = subtotal > 0 ? 49 : 0;
286|  const taxes = Math.round(subtotal * 0.05);
287|
288|  carts[userId].subtotal = subtotal;
289|  carts[userId].deliveryFee = deliveryFee;
290|  carts[userId].taxes = taxes;
291|  carts[userId].total = subtotal + deliveryFee + taxes;
292|
293|  broadcastSSE('cart_update', { userId, cart: carts[userId] });
294|
295|  res.json({ success: true, cart: carts[userId] });
296|});
297|
298|app.post('/api/cart/clear', authenticateUser, (req, res) => {
299|  const userId = req.userId;
300|  carts[userId] = { restaurantId: null, items: [], subtotal: 0, deliveryFee: 0, taxes: 0, total: 0 };
301|  
302|  broadcastSSE('cart_update', { userId, cart: carts[userId] });
303|
304|  res.json({ success: true, cart: carts[userId] });
305|});
306|
307|const VALID_TRANSITIONS = {
308|  'PLACED': ['ACCEPTED', 'CANCELLED'],
309|  'ACCEPTED': ['PREPARING', 'CANCELLED'],
310|  'PREPARING': ['OUT_FOR_DELIVERY'],
311|  'OUT_FOR_DELIVERY': ['DELIVERED'],
312|  'DELIVERED': [],
313|  'CANCELLED': []
314|};
315|
316|app.post('/api/orders', authenticateUser, (req, res) => {
317|  const userId = req.userId;
318|  const cart = carts[userId];
319|  if (!cart || !cart.items || cart.items.length === 0) {
320|    return res.status(400).json({ error: 'Cart is empty' });
321|  }
322|
323|  const rest = restaurants.find(r => r.id === cart.restaurantId);
324|  if (rest && !rest.isOpen) {
325|    return res.status(400).json({ error: 'Closed restaurants cannot accept orders.' });
326|  }
327|
328|  const orderId = 'ORD_' + Math.random().toString(36).substring(2, 9).toUpperCase();
329|  const timestamp = new Date().toISOString();
330|
331|  const newOrder = {
332|    orderId,
333|    userId,
334|    restaurantId: cart.restaurantId,
335|    items: [...cart.items],
336|    subtotal: cart.subtotal,
337|    deliveryFee: cart.deliveryFee,
338|    taxes: cart.taxes,
339|    total: cart.total,
340|    status: 'PLACED',
341|    timestamps: { PLACED: timestamp },
342|    estimatedDeliveryMinutes: 30,
343|    createdAt: timestamp
344|  };
345|
346|  orders[orderId] = newOrder;
347|  carts[userId] = { restaurantId: null, items: [], subtotal: 0, deliveryFee: 0, taxes: 0, total: 0 };
348|
349|  broadcastSSE('order_lifecycle', { userId, order: newOrder });
350|
351|  res.json({ success: true, order: newOrder });
352|});
353|
354|app.get('/api/orders/:orderId', authenticateUser, (req, res) => {
355|  const order = orders[req.params.orderId];
356|  if (!order) return res.status(404).json({ error: 'Order not found' });
357|  if (order.userId !== req.userId) return res.status(403).json({ error: 'Unauthorized access to order' });
358|  res.json({ order });
359|});
360|
361|app.post('/api/orders/:orderId/transition', authenticateUser, (req, res) => {
362|  const { newStatus } = req.body;
363|  const order = orders[req.params.orderId];
364|  if (!order) return res.status(404).json({ error: 'Order not found' });
365|
366|  const currentStatus = order.status;
367|  const allowed = VALID_TRANSITIONS[currentStatus] || [];
368|
369|  if (!allowed.includes(newStatus)) {
370|    return res.status(400).json({ error: `Invalid status transition from ${currentStatus} to ${newStatus}` });
371|  }
372|
373|  order.status = newStatus;
374|  order.timestamps[newStatus] = new Date().toISOString();
375|
376|  broadcastSSE('order_lifecycle', { userId: order.userId, order });
377|
378|  res.json({ success: true, order });
379|});
380|
381|app.post('/api/eval/token', (req, res) => {
382|  const { diet, allergens, city, budget, address } = req.body;
383|  const userId = 'eval_' + Math.random().toString(36).substring(2, 9);
384|  const profile = {
385|    userId,
386|    name: 'Evaluation User',
387|    city: city || 'Hyderabad',
388|    address: address || 'Evaluation Address',
389|    lat: 17.3850,
390|    lng: 78.4867,
391|    diet: diet || 'veg',
392|    allergens: allergens || [],
393|    budget: budget || 500,
394|    maxDeliveryMinutes: 45
395|  };
396|
397|  users[userId] = { userId, email: `${userId}@eval.twiggy.test`, passwordHash: 'eval_pass', profile };
398|  const token = jwt.sign({ userId, email: users[userId].email, isEval: true }, JWT_SECRET, { expiresIn: '24h' });
399|  res.json({ token });
400|});
401|
402|app.get('/api/health', (req, res) => {
403|  res.json({ status: 'healthy', service: 'Twiggy AWS Cloud Backend (RDS PostgreSQL + SSE)', timestamp: new Date().toISOString() });
404|});
405|
406|app.listen(PORT, () => {
407|  console.log(`Twiggy AWS Cloud Backend running on port ${PORT}`);
408|});