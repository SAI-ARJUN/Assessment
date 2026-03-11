import { useEffect, useState } from 'react';
import DataTable from './components/DataTable';
import './App.css';

// Column definitions for the product table
const PRODUCT_COLUMNS = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Product Name' },
    { key: 'description', label: 'Description' },
    { key: 'price', label: 'Price ($)' },
    { key: 'stock', label: 'Stock' },
    { key: 'created_at', label: 'Created At' },
];

function App() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch('/products')
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then((json) => {
                setProducts(json.data || []);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setError(err.message);
                setLoading(false);
            });
    }, []);

    return (
        <div className="app">
            {/* Hero Header */}
            <header className="app-header">
                <div className="header-content">
                    <h1 className="app-title">🛒 Products Dashboard</h1>
                    <p className="app-subtitle">
                        Browse, filter, and sort your product catalogue in real time.
                    </p>
                </div>
            </header>

            {/* Main content */}
            <main className="app-main">
                {loading && (
                    <div className="status-card loading">
                        <span className="spinner" />
                        Loading products…
                    </div>
                )}

                {error && (
                    <div className="status-card error">
                        ⚠️ Could not fetch products: <strong>{error}</strong>
                        <br />
                        <small>Make sure the backend is running on port 5000.</small>
                    </div>
                )}

                {!loading && !error && (
                    <DataTable columns={PRODUCT_COLUMNS} data={products} />
                )}
            </main>

            <footer className="app-footer">
                <p>Products API · Express.js + MySQL · React + Vite</p>
            </footer>
        </div>
    );
}

export default App;
