# 🐔 Eggs n Joy — Poultry Management System

A full-stack web application for managing a poultry farm — tracking flocks, daily egg production, feed, sales, expenses, and inventory.

## Tech Stack

**Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack React Query  
**Backend:** Node.js, Express  
**Database:** PostgreSQL  

## Features

- 📊 Dashboard with live KPIs and charts
- 🐦 Flock & shed management
- 🥚 Daily egg production entry
- 🌾 Feed formulas & production tracking
- 💰 Sales & invoice generation
- 📦 Egg inventory tracking
- 🧾 Expense logging
- 📈 Reports with date range filtering
- 🔐 JWT authentication

## Getting Started

### Prerequisites
- Node.js v18+
- PostgreSQL v14+

### Setup

1. Clone the repo
   \`\`\`bash
   git clone https://github.com/YOUR_USERNAME/eggs-n-joy.git
   cd eggs-n-joy
   \`\`\`

2. Set up the backend
   \`\`\`bash
   cd backend
   npm install
   cp .env.example .env
   # Fill in your PostgreSQL credentials in .env
   npm run db:migrate
   npm run db:seed
   npm run dev
   \`\`\`

3. Set up the frontend
   \`\`\`bash
   cd frontend
   npm install
   npm run dev
   \`\`\`

4. Open http://localhost:5173 and log in with `admin` / `admin123`

## Project Structure

\`\`\`
eggs-n-joy/
├── frontend/          # Vite + React + TypeScript
│   └── src/
│       ├── pages/     # All page components
│       ├── services/  # API client and React Query hooks
│       ├── components/
│       └── types/
└── backend/           # Node.js + Express API
    └── src/
        ├── routes/    # All API route handlers
        ├── middleware/ # JWT auth middleware
        └── db/        # DB connection, migration, seed
\`\`\`