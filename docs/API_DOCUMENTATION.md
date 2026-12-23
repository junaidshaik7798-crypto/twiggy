# API Documentation - Twiggy Genie AI

## Base URL
`http://localhost:4000/api` (Local) / Production domain in deployed environments.

## Endpoints

### 1. Health Check
- **GET `/health`**
- **Response**: `{ status: "healthy", service: "Twiggy Commerce Backend" }`

### 2. Generate Evaluation Token
- **POST `/eval/token`**
- **Body**: `{ diet, allergens, city, budget, address }`
- **Response**: `{ token }`

### 3. Search Restaurants
- **GET `/restaurants?city=Hyderabad&diet=veg&maxPrice=500`**
- **Headers**: `Authorization: Bearer <token>` or `x-user-id: user_vip`
- **Response**: `{ restaurants: [...] }`

### 4. Cart Management
- **GET `/cart`**
- **POST `/cart/add`** (`{ restaurantId, itemId, quantity }`)
- **POST `/cart/remove`** (`{ itemId }`)
- **POST `/cart/clear`**

### 5. Orders & Lifecycle
- **POST `/orders`** (Creates order and triggers backend confirmation)
- **GET `/orders/:orderId`**
- **POST `/orders/:orderId/transition`** (`{ newStatus }`)

### 6. Real-Time SSE Stream
- **GET `/stream`**
- **Description**: Server-Sent Events stream for real-time cart updates and order lifecycle progression.
