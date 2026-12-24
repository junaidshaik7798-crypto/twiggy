# Twiggy Genie - AI-Powered Food Ordering Platform

Twiggy Genie is a complete, production-grade, database-backed commerce platform consisting of three tightly integrated components:

1. **Twiggy Commerce Backend** (`/backend`): Express.js server providing REST APIs for restaurants, multi-city menus, cart management, dietary filters, budgeting, and order tracking.
2. **Twiggy MCP Server** (`/mcp-server`): Model Context Protocol (MCP) server implementing 8 robust tools (`search_restaurants`, `get_restaurant_menu`, `get_cart`, `add_to_cart`, `clear_cart`, `preview_order`, `place_order`, `get_order_status`) for integration with Claude Desktop, Cursor, MCP Inspector, or custom AI clients.
3. **Genie AI Web Application** (`/frontend`): React + Vite single-page application featuring multi-city catalog search, live cart state, checkout order breakdown, and an interactive AI Genie assistant chat.

## Getting Started

### 1. Install Dependencies
```bash
cd backend && npm install
cd ../mcp-server && npm install
cd ../frontend && npm install
```

### 2. Run Services
- **Backend**: `cd backend && npm start` (Runs on port 4000)
- **Frontend**: `cd frontend && npm run dev` (Runs on port 3000)
- **MCP Server**: `cd mcp-server && npm start` (Stdio transport)
