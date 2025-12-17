# Employee Management App + DevPlaza Integration

A test project integrating a simple Employee Management app with **DevPlaza** microservices, all connected to **Supabase PostgreSQL**.

## Project Structure

```
test/
├── src/                    # React frontend (Employee Management)
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── backend/                # FastAPI backend
│   ├── main.py
│   ├── config.py
│   └── requirements.txt
├── docker-compose.yml      # DevPlaza services
├── .env.docker             # Docker environment variables
├── package.json
└── vite.config.js
```

---

## Part 1: Setup Supabase Database

### 1.1 Get Your Supabase Credentials

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Settings > Database**
4. Find these values:
   - **Host**: `db.<project-ref>.supabase.co`
   - **Database**: `postgres`
   - **Port**: `5432` (direct) or `6543` (pooler)
   - **User**: `postgres`
   - **Password**: Your database password

### 1.2 Create Employee Table

In Supabase SQL Editor, run:

```sql
CREATE TABLE employees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  department TEXT NOT NULL,
  position TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations" ON employees FOR ALL USING (true) WITH CHECK (true);
```

---

## Part 2: DevPlaza Integration

### 2.1 Configure Environment

Create a `.env` file in the project root with your Supabase credentials:

```bash
# Copy the sample file
cp env.docker.sample .env
```

Then edit `.env` with your Supabase database credentials:

```env
DB_USER=postgres
DB_PASSWORD=your_supabase_db_password
DB_HOST=db.your-project-ref.supabase.co
DB_PORT=5432
DB_NAME=postgres
```

### 2.2 Start DevPlaza Services

```bash
docker-compose up -d
```

### 2.3 Verify Services Are Running

```bash
docker ps
```

You should see:

| Service | Container | Port |
|---------|-----------|------|
| Auth Management | auth-mgmt | 3000 |
| Tenant Management | tenant-mgmt | 3001 |
| User Management | user-mgmt | 3002 |
| Product Management | product-mgmt | 3004 |
| DevPlaza Frontend | devplaza-customer | 5174 |

### 2.4 Access DevPlaza

- **DevPlaza Frontend**: http://localhost:5174
- **Auth API**: http://localhost:3000
- **Tenant API**: http://localhost:3001
- **User API**: http://localhost:3002
- **Product API**: http://localhost:3004

### 2.5 View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker logs -f auth-mgmt
docker logs -f tenant-mgmt
docker logs -f user-mgmt
docker logs -f product-mgmt
```

### 2.6 Stop Services

```bash
docker-compose down
```

---

## Part 3: Employee Management App

### 3.1 Setup Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create `backend/.env`:

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
```

Start the backend:

```bash
uvicorn main:app --reload --port 8000
```

### 3.2 Setup Frontend

```bash
# From project root
npm install
npm run dev
```

---

## Service Ports Summary

| Service | Port | URL |
|---------|------|-----|
| Employee Frontend (React) | 5173 | http://localhost:5173 |
| Employee Backend (FastAPI) | 8000 | http://localhost:8000 |
| DevPlaza Frontend | 5174 | http://localhost:5174 |
| Auth Management | 3000 | http://localhost:3000 |
| Tenant Management | 3001 | http://localhost:3001 |
| User Management | 3002 | http://localhost:3002 |
| Product Management | 3004 | http://localhost:3004 |

---

## Troubleshooting

### Database Connection Issues

1. **Check Supabase connection**: Ensure your IP is whitelisted in Supabase
   - Go to: Settings > Database > Network > Add IP
   
2. **Verify credentials**: Double-check your `.env` values

3. **Test connection manually**:
   ```bash
   psql "postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres"
   ```

### Docker Issues

1. **Restart services after env changes**:
   ```bash
   docker-compose down && docker-compose up -d
   ```

2. **Rebuild without cache**:
   ```bash
   docker-compose build --no-cache
   docker-compose up -d
   ```

3. **Check container logs**:
   ```bash
   docker logs -f <container_name>
   ```

---

## Quick Start (All Services)

```bash
# 1. Create and configure .env with Supabase credentials
cp env.docker.sample .env
# Edit .env with your Supabase database credentials

# 2. Start DevPlaza
docker-compose up -d

# 3. Start Employee Backend (in new terminal)
cd backend && source venv/bin/activate && uvicorn main:app --reload

# 4. Start Employee Frontend (in new terminal)
npm run dev
```

You're all set! 🚀
