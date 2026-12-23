# AWS Deployment Guide (AWS Amplify & Amazon RDS / DynamoDB)

## 1. Frontend & Backend Hosting on AWS Amplify
Twiggy Genie AI is configured for deployment on **AWS Amplify** using `amplify.yml`.
- **Frontend**: Vite SPA built and hosted via Amplify Static Hosting / SSR.
- **Backend**: Node.js Express server running on Amplify compute or AWS ECS / Lambda.

## 2. Database Migration to Amazon RDS (PostgreSQL)
1. Provision an **Amazon RDS PostgreSQL** instance or AWS Aurora serverless database.
2. Update the environment variables in AWS Amplify Console:
   - `DATABASE_URL=postgresql://<username>:<password>@<rds-endpoint>:5432/twiggy_db`
   - `JWT_SECRET=<secure_production_jwt_secret>`
3. Run database migrations via Prisma or node migration scripts against the RDS instance.
