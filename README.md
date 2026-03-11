# SET 2 Assessment — Products Management App

A full-stack web application with a **React** frontend and an **Express.js + MySQL** backend, demonstrating:

- ✅ **Task 1** – Reusable `DataTable` React component (filter + sort)
- ✅ **Task 2** – CRUD REST API for products (GET, POST, PUT, DELETE)
- ✅ **Task 3** – Soft delete with restore, and a MySQL trigger preventing restoring products deleted > 30 days ago

---

## Project Structure

```
Assessment/
├── backend/
│   ├── db/
│   │   ├── connection.js     # MySQL2 pool
│   │   ├── migration.sql     # Table schema + trigger
│   │   └── seed.sql          # Sample data
│   ├── routes/
│   │   └── products.js       # All route handlers
│   ├── .env.example          # Environment variable template
│   ├── package.json
│   └── server.js             # Entry point
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── DataTable.jsx  # Reusable table component
    │   │   └── DataTable.css
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MySQL](https://dev.mysql.com/downloads/) 8.0+ (running locally)

---

## 1. Database Setup

Open your MySQL client (MySQL Workbench or CLI) and run the scripts **in order**:

```sql
-- Step 1: Create the table and trigger
SOURCE /path/to/backend/db/migration.sql;

-- Step 2: Insert sample data
SOURCE /path/to/backend/db/seed.sql;
```

Or from the command line:

```bash
mysql -u root -p < backend/db/migration.sql
mysql -u root -p < backend/db/seed.sql
```

---

## 2. Backend Setup

```bash
cd backend

# Copy environment file and fill in your MySQL credentials
cp .env.example .env
# Edit .env: set DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, PORT

# Install dependencies
npm install

# Start development server (with auto-reload)
npm run dev
```

Server will start on **http://localhost:5000**.

---

## 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

App will open on **http://localhost:5173**.

> The Vite dev server proxies all `/products` requests to the backend on port 5000, so no CORS issues during development.

---

## API Endpoints

| Method | Endpoint                  | Description                                  |
|--------|---------------------------|----------------------------------------------|
| GET    | `/products`               | Fetch all active (non-deleted) products      |
| GET    | `/products/deleted`       | Fetch all soft-deleted products              |
| GET    | `/products/:id`           | Fetch a single active product                |
| POST   | `/products`               | Create a new product                         |
| PUT    | `/products/:id`           | Update a product                             |
| DELETE | `/products/:id`           | Soft delete (sets `deleted_at = NOW()`)      |
| PUT    | `/products/:id/restore`   | Restore a soft-deleted product               |

### Example: Create a Product

```json
POST /products
Content-Type: application/json

{
  "name": "Gaming Chair",
  "description": "Ergonomic gaming chair with lumbar support",
  "price": 249.99,
  "stock": 30
}
```

---

## Soft Delete & Restore

- **Soft delete**: `DELETE /products/:id` sets `deleted_at = NOW()`. The record is hidden from `GET /products` but NOT removed from the database.
- **Restore**: `PUT /products/:id/restore` sets `deleted_at = NULL`.
- **Database Trigger** (`prevent_restore_old_deleted`): A `BEFORE UPDATE` trigger on the `products` table blocks any restore attempt where `deleted_at` is older than **30 days**, returning a `400` error with the message:
  > *"Cannot restore: product was deleted more than 30 days ago."*

The seed data includes one product deleted 31 days ago to demonstrate this trigger.

---

## DataTable Component Usage

```jsx
import DataTable from './components/DataTable';

const columns = [
  { key: 'id',    label: 'ID' },
  { key: 'name',  label: 'Product Name' },
  { key: 'price', label: 'Price ($)' },
];

const data = [
  { id: 1, name: 'Wireless Mouse', price: 29.99 },
  { id: 2, name: 'Mechanical Keyboard', price: 89.99 },
];

<DataTable columns={columns} data={data} />
```

**Features:**
- 🔍 Real-time filter across all columns
- ↑↓ Click any column header to sort (asc/desc toggle)
- Row count indicator showing filtered vs. total rows

---

## Dependencies

### Backend
| Package   | Purpose                          |
|-----------|----------------------------------|
| express   | HTTP server / router             |
| mysql2    | MySQL client (promise-based)     |
| cors      | Cross-origin request support     |
| dotenv    | Load .env config                 |
| nodemon   | Auto-restart on file changes     |

### Frontend
| Package              | Purpose                       |
|----------------------|-------------------------------|
| react / react-dom    | UI framework                  |
| vite                 | Build tool / dev server       |
| @vitejs/plugin-react | Vite plugin for JSX           |
