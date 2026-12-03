
import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import api from "../services/api";
import "./Products.css";

function Products() {
  const [productsData, setProductsData] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products from MongoDB
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/products");
        const products = response.data.products || [];

        const formattedProducts = products.map((product) => ({
          ...product,
          id: product._id || product.id,
          title: product.name || product.title || "Unnamed Product",
          brand: product.brand || "AURAMART",
          category: (product.category || "general").toLowerCase(),
          price: Number(product.price) || 0,
          image: product.image || "/products/placeholder.png",
          rating: product.rating ?? 0,
          reviews: product.reviews ?? 0,
          stock: Number(product.stock) || 0,
        }));

        setProductsData(formattedProducts);
      } catch (err) {
        console.error("Failed to fetch products:", err);

        setError(
          "Unable to load products. Please check your connection and try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Search and category filtering
  const filteredProducts = productsData.filter((product) => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      product.title.toLowerCase().includes(searchText) ||
      product.brand.toLowerCase().includes(searchText) ||
      product.category.toLowerCase().includes(searchText);

    const matchesCategory =
      category === "all" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const productCount = filteredProducts.length;

  return (
    <div className="products-page">

      {/* PAGE HEADER */}
      <section className="products-header">
        <div>
          <p className="products-small">
            AURAMART COLLECTION
          </p>

          <h1>Explore Our Products</h1>

          <p>
            Discover the latest smartphones and premium laptops.
          </p>
        </div>
      </section>

      {/* SEARCH AND FILTER */}
      <section className="products-controls">

        <div className="search-box">
          <span>🔎</span>

          <input
            type="text"
            placeholder="Search iPhone, Samsung, MacBook..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search products"
          />

          {search && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter products by category"
        >
          <option value="all">All Categories</option>
          <option value="smartphones">Smartphones</option>
          <option value="laptops">Laptops</option>
        </select>

      </section>

      {/* PROFESSIONAL PRODUCT COUNT HEADER */}
      {!loading && !error && (
        <div className="products-results-header">

          <div className="products-results-title">
            <h2>Browse Our Collection</h2>

            <p>
              Find the perfect product for you.
            </p>
          </div>

          <div className="products-count-badge">
            <span className="count-number">
              {productCount}
            </span>

            <span className="count-label">
              {productCount === 1 ? "Product" : "Products"}
            </span>
          </div>

        </div>
      )}

      {/* PRODUCTS SECTION */}
      <section className="products-section">

        {loading ? (
          <div className="no-products">
            <h2>Loading products...</h2>
            <p>Please wait while we fetch our collection.</p>
          </div>

        ) : error ? (
          <div className="no-products">
            <h2>Something went wrong</h2>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>

        ) : filteredProducts.length === 0 ? (
          <div className="no-products">
            <h2>No products found</h2>

            <p>
              {productsData.length === 0
                ? "No products have been added yet."
                : "Try another search or category."}
            </p>

            {(search || category !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>

        ) : (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}

      </section>
    </div>
  );
}

export default Products;
