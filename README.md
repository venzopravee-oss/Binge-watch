# BingeWatch

Full-stack movie tracking application with user authentication.

## Stack

- **Frontend:** React + Vite + TypeScript + TailwindCSS + Zustand + Axios
- **Backend:** Node.js + Express + PostgreSQL + Prisma
- **Auth:** JWT + bcrypt

## Project Structure

```
├── client/          # React frontend
├── server/          # Express backend
│   ├── controllers/
│   ├── middleware/
│   ├── prisma/
│   ├── routes/
│   └── utils/
└── package.json     # Root workspace config
```

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Setup environment variables:**
   - Copy `server/.env.example` to `server/.env`
   - Copy `client/.env.example` to `client/.env`
   - Fill in your values

3. **Setup database:**
   ```bash
   npm run prisma:migrate
   npm run prisma:generate
   ```

4. **Run development:**
   ```bash
   npm run dev
   ```

## Environment Variables

### Server (.env)
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT signing
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)

### Client (.env)
- `VITE_API_URL` - Backend API URL

## Deployment

See deployment configuration in `server/.env.example` and `client/.env.example`.
