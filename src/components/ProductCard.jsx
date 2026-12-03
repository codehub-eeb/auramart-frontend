
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./ProductCard.css";

function ProductCard({ product }) {
  const { addToCart } = useCart();

  const [imageError, setImageError] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  if (!product) return null;

  // PRODUCT DETAILS
  const productId = product._id || product.id;

  const productName =
    product.title || product.name || "Unnamed Product";

  const price = Number(product.price);
  const rating = Number(product.rating);
  const reviews = Number(product.reviews);
  const stock = Number(product.stock);

  const safePrice =
    Number.isFinite(price) && price >= 0 ? price : 0;

  const safeRating =
    Number.isFinite(rating)
      ? Math.min(5, Math.max(0, rating))
      : 0;

  const safeReviews =
    Number.isFinite(reviews) && reviews >= 0
      ? reviews
      : 0;

  const safeStock =
    Number.isFinite(stock) && stock >= 0
      ? stock
      : 0;

  const isOutOfStock = safeStock <= 0;

  const productLink = productId
    ? `/products/${productId}`
    : "/products";

  // ADD TO CART
  const handleAddToCart = () => {
    if (isOutOfStock) {
      setCartMessage("Sorry! This product is out of stock.");
      return;
    }

    try {
      const success = addToCart({
        ...product,
        id: productId,
        _id: productId,
        title: productName,
        name: productName,
        price: safePrice,
        stock: safeStock,
      });

      if (success) {
        setCartMessage(`${productName} added to cart!`);
      } else {
        setCartMessage(
          "Unable to add product. Check stock availability."
        );
      }
    } catch (error) {
      console.error("Add to cart error:", error);

      setCartMessage(
        "Something went wrong. Please try again."
      );
    }
  };

  return (
    <article className="product-card">

      {/* PRODUCT IMAGE */}

      <Link
        to={productLink}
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
            <span aria-hidden="true">📦</span>
            <p>Image unavailable</p>
          </div>
        )}

        {isOutOfStock && (
          <span className="out-of-stock-badge">
            Out of Stock
          </span>
        )}
      </Link>

      {/* PRODUCT INFORMATION */}

      <div className="product-info">

        <span className="product-category">
          {product.category || "General"}
        </span>

        <p className="product-brand">
          {product.brand || "AuraMart"}
        </p>

        <Link
          to={productLink}
          className="product-title-link"
        >
          <h3 className="product-title">
            {productName}
          </h3>
        </Link>

        {/* RATING */}

        <div
          className="product-rating"
          aria-label={`Rated ${safeRating.toFixed(1)} out of 5, ${safeReviews} reviews`}
        >
          <span>
            ⭐ {safeRating.toFixed(1)}
          </span>

          <span>
            ({safeReviews} reviews)
          </span>
        </div>

        {/* STOCK STATUS */}

        <div className="product-stock">
          {isOutOfStock ? (
            <span className="stock-unavailable">
              Currently unavailable
            </span>
          ) : (
            <span
              className={
                safeStock <= 5
                  ? "stock-low"
                  : "stock-available"
              }
            >
              {safeStock <= 5
                ? `Only ${safeStock} left!`
                : `In Stock: ${safeStock}`}
            </span>
          )}
        </div>

        {/* PRICE AND CART */}

        <div className="product-bottom">

          <span className="product-price">
            ₹{safePrice.toLocaleString("en-IN")}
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

        {/* CART FEEDBACK */}

        <p
          className="product-cart-message"
          role="status"
          aria-live="polite"
        >
          {cartMessage}
        </p>

      </div>
    </article>
  );
}

export default ProductCard;
