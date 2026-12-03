
import { useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useEffect, useState } from "react";
import "./ProductDetails.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

function ProductDetails() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        setError("");
        setProduct(null);

        const response = await fetch(
          `${API_URL}/products/${encodeURIComponent(productId)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch product details."
          );
        }

        const rawProduct = data.product || data;

        if (!rawProduct || !rawProduct._id) {
          throw new Error("Product not found.");
        }

        const formattedProduct = {
          id: rawProduct._id,
          title: rawProduct.name || rawProduct.title || "Untitled Product",
          brand: rawProduct.brand || "Unknown Brand",
          price: Number(rawProduct.price) || 0,
          category: rawProduct.category || "General",
          rating: Number(rawProduct.rating) || 0,
          reviews: Number(rawProduct.reviews) || 0,
          image: rawProduct.image || "",
          description:
            rawProduct.description || "No description available.",
          stock: Number(rawProduct.stock) || 0,
        };

        if (isMounted) {
          setProduct(formattedProduct);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (productId) {
      fetchProduct();
    } else {
      setError("Invalid product ID.");
      setIsLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [productId, retryCount]);

  const addProduct = () => {
    if (!product) return;

    if (product.stock <= 0) {
      alert("Sorry, this product is currently out of stock.");
      return;
    }

    addToCart(product);

    alert(`${product.title} added to cart!`);

    navigate("/cart");
  };

  if (isLoading) {
    return (
      <div className="product-details-page">
        <div className="details-message">
          <h2>Loading Product...</h2>
          <p>Please wait while we fetch product details.</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-details-page">
        <div className="details-message">
          <h1>Product Not Found</h1>
          <p>{error || "The requested product is unavailable."}</p>

          <button
            className="back-btn"
            onClick={() => navigate("/products")}
          >
            Back to Products
          </button>

          {error && (
            <button
              className="details-cart-btn"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="product-details-page">
      <button
        className="back-btn"
        onClick={() => navigate("/products")}
      >
        ← Back to Products
      </button>

      <div className="product-details">
        <div className="details-image">
          {product.image ? (
            <img src={product.image} alt={product.title} />
          ) : (
            <div className="details-image-placeholder">
              Image Not Available
            </div>
          )}
        </div>

        <div className="details-content">
          <span className="details-category">
            {product.category}
          </span>

          <p className="details-brand">{product.brand}</p>

          <h1>{product.title}</h1>

          <div className="details-rating">
            ⭐ {product.rating.toFixed(1)}
            <span>({product.reviews} reviews)</span>
          </div>

          <h2 className="details-price">
            ₹{product.price.toLocaleString("en-IN")}
          </h2>

          <p className="details-description">
            {product.description}
          </p>

          <p className="details-stock">
            {product.stock > 0
              ? `In Stock: ${product.stock}`
              : "Out of Stock"}
          </p>

          <div className="details-features">
            <span>✓ Premium Quality</span>
            <span>✓ Fast Delivery</span>
            <span>✓ Secure Payment</span>
            <span>✓ Easy Returns</span>
          </div>

          <button
            className="details-cart-btn"
            onClick={addProduct}
            disabled={product.stock <= 0}
          >
            {product.stock > 0
              ? "🛒 Add to Cart"
              : "Out of Stock"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
