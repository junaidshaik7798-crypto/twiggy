# Architecture: Twiggy Genie AI

## 1. Component Responsibilities
- **Frontend (`/frontend`)**: React 18 / Vite single-page application handling user interactions, conversational chat with Twiggy Genie, live cart management, mandatory order review modal, and real-time SSE stream listeners.
- **Backend (`/backend`)**: Node.js Express server providing authenticated REST APIs, cart operations, order state machine (`PLACED`, `ACCEPTED`, `PREPARING`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`), and SSE broadcasting (`/api/stream`).
- **MCP Server (`/mcp-server`)**: Model Context Protocol server exposing tool capabilities (`search_restaurants`, `add_to_cart`, `preview_order`, `place_order`, `track_order`) to AI agents.
- **Dataset (`/dataset`)**: Domain data stores for restaurants, menus, user profiles, and test fixtures.
- **Evaluations (`/evaluations`)**: Automated test runners validating intent recognition, tool precision, and safety compliance.

## 2. Request Flow
1. User enters natural language prompt or clicks UI buttons in Frontend.
2. Frontend triggers AI agent processing loop and dispatches REST calls or MCP tool executions to Backend.
3. Backend validates authentication (JWT or `x-user-id` header), executes business logic, mutates state, and pushes real-time events over SSE.
4. Frontend updates UI state and renders confirmation alerts upon backend verification.

## 3. Authentication Flow
- Clients authenticate via Bearer JWT (`/api/eval/token`) or `x-user-id` header for sandbox profiles.
- Token validation middleware decodes JWT and populates `req.userId`.

## 4. MCP Tool Execution
- AI agents inspect available tools, generate structured JSON arguments, and execute actions through the MCP server and backend REST endpoints.
- All tool executions are logged in real time to the frontend MCP Tool Execution Trace panel.

## 5. Agent Architecture
- Conversational AI agent (Twiggy Genie) interprets user intents, recommends dietary-aligned dishes, enforces budget constraints, and guides users through cart building and order placement.

## 6. Confirmation Lifecycle
1. **Cart Building**: Items added via conversational prompts or UI.
2. **Order Preview**: Mandatory review of items, restaurant, subtotal, delivery fee, taxes, and delivery address.
3. **User Confirmation**: Explicit click on "Approve & Place Order".
4. **Backend Verification**: `POST /api/orders` creates order and returns backend confirmation.
5. **Success State**: UI displays success message *only* after backend confirmation.

## 7. Database Relationships
- **Users 1:1 Carts**: Each user maintains an active cart tied to a single restaurant.
- **Carts 1:N Cart Items**: Items reference specific menu items and quantities.
- **Orders 1:N Order Items**: Placed orders store immutable snapshots of purchased items, pricing breakdown, and lifecycle timestamps.

## 8. Security Boundaries
- Strict separation between unauthenticated endpoints (health, eval token generation) and authenticated resource routes.
- CORS policies restricting cross-origin access.
- Mandatory user verification for order placement and status tracking.

## 9. Evaluation Architecture
- Automated evaluation runners test intent accuracy, tool execution correctness, and strict adherence to confirmation guardrails.
