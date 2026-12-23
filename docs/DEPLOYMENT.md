# Twiggy Genie AI - Production Deployment Guide

## 1. Database Deployment (Supabase / Neon)
1. Provision a PostgreSQL instance on **Supabase** or **Neon**.
2. Run database migrations located in `backend/migrations/`.
3. Set connection string environment variables (`DATABASE_URL`).

## 2. Backend Deployment (Render / Railway)
1. Link your GitHub repository to **Render** or **Railway**.
2. Set root directory to `backend`.
3. Configure environment variables:
   - `PORT=4000`
   - `JWT_SECRET=<secure_random_secret>`
   - `SUPABASE_URL=<your_supabase_url>`
   - `SUPABASE_SERVICE_ROLE_KEY=<your_service_role_key>`
4. Verify deployment via health check: `https://<your-backend-url>/api/health`.

## 3. Frontend Deployment (Vercel)
1. Import `twiggy-genie` frontend directory into **Vercel**.
2. Set build command: `npm run build` and output directory: `dist`.
3. Configure environment variable:
   - `VITE_API_URL=https://<your-backend-url>`
4. Deploy.

## 4. MCP Server Deployment & Streamable HTTP
1. Expose MCP server via HTTPS endpoint on Render/Railway at `/mcp`.
2. Ensure Streamable HTTP protocol is enabled.
3. Configure authenticated remote clients via bearer tokens in authorization headers.
