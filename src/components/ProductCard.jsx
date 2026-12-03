
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./ProductCard.css";

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [imageError, setImageError] = useState(false);

  if (!product) return null;

  const productId = product._id || product.id;
  const productName = product.title || product.name || "Unnamed Product";

  const price = Number(product.price) || 0;
  const rating = Number(product.rating) || 0;
  const reviews = Number(product.reviews) || 0;
  const stock = Number(product.stock) || 0;

  const isOutOfStock = stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      alert("Sorry! This product is currently out of stock.");
      return;
    }

    addToCart({
      ...product,
      id: productId,
      _id: productId,
      title: productName,
      name: productName,
    });

    alert(`${productName} added to cart!`);
  };

  return (
    <div className="product-card">

      <Link
        to={productId ? `/products/${productId}` : "/products"}
        className="product-image-container"
        aria-label={`View ${productName} details`}
      >
        {!imageError && product.image ? (
          <img
            src={product.image}
            alt={productName}
            className="product-image"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="product-image-fallback">
            <span>📦</span>
            <p>Image unavailable</p>
          </div>
        )}

        {isOutOfStock && (
          <span className="out-of-stock-badge">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="product-info">

        <span className="product-category">
          {product.category || "General"}
        </span>

        <p className="product-brand">
          {product.brand || "AuraMart"}
        </p>

        <Link
          to={productId ? `/products/${productId}` : "/products"}
          className="product-title-link"
        >
          <h3 className="product-title">
            {productName}
          </h3>
        </Link>

        <div className="product-rating">
          <span>⭐ {rating.toFixed(1)}</span>
          <span>({reviews} reviews)</span>
        </div>

        <div className="product-stock">
          {isOutOfStock ? (
            <span className="stock-unavailable">
              Currently unavailable
            </span>
          ) : (
            <span className={stock <= 5 ? "stock-low" : "stock-available"}>
              {stock <= 5
                ? `Only ${stock} left!`
                : `In Stock: ${stock}`}
            </span>
          )}
        </div>

        <div className="product-bottom">

          <span className="product-price">
            ₹{price.toLocaleString("en-IN")}
          </span>

          <button
            type="button"
            className="add-cart-btn"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            aria-label={
              isOutOfStock
                ? `${productName} is out of stock`
                : `Add ${productName} to cart`
            }
          >
            {isOutOfStock ? "Unavailable" : "🛒 Add"}
          </button>

        </div>
      </div>
    </div>
  );
}

export default ProductCard;
