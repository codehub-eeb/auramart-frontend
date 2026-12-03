import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Cart.css";

function formatPrice(value) {
  const price = Number(value);

  return `₹${(Number.isFinite(price) ? price : 0).toLocaleString(
    "en-IN"
  )}`;
}

function Cart() {
  const {
    cartItems,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    totalPrice,
    isCartLoaded,
  } = useCart();

  // Wait until cart data loads from localStorage
  if (!isCartLoaded) {
    return (
      <div className="empty-cart">
        <div className="empty-cart-icon">🛒</div>
        <h1>Loading Your Cart...</h1>
        <p>Please wait while we load your cart.</p>
      </div>
    );
  }

  // Empty cart
  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="empty-cart">
        <div className="empty-cart-icon">🛒</div>

        <h1>Your Cart is Empty</h1>

        <p>
          Looks like you haven't added anything to your cart yet.
        </p>

        <Link to="/products" className="continue-shopping">
          Continue Shopping →
        </Link>
      </div>
    );
  }

  // Total quantity of all products
  const totalQuantity = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  const safeTotalPrice = Number(totalPrice) || 0;

  return (
    <div className="cart-page">
      {/* Header */}
      <section className="cart-header">
        <p>YOUR SHOPPING CART</p>

        <h1>Shopping Cart</h1>

        <span>
          {totalQuantity} item(s) in your cart
        </span>
      </section>

      {/* Main Cart */}
      <div className="cart-layout">
        {/* Cart Products */}
        <div className="cart-items">
          {cartItems.map((item) => {
            const productId = item.id || item._id;
            const quantity = Number(item.quantity) || 1;
            const price = Number(item.price) || 0;
            const stock =
              item.stock === null || item.stock === undefined
                ? null
                : Number(item.stock);

            const isMaxStockReached =
              stock !== null &&
              Number.isFinite(stock) &&
              quantity >= stock;

            const itemSubtotal = price * quantity;

            return (
              <div className="cart-item" key={productId}>
                {/* Product Image */}
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title || item.name || "Product"}
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="cart-product-image-fallback"
                    role="img"
                    aria-label="Product image unavailable"
                  >
                    📦
                  </div>
                )}

                {/* Product Details */}
                <div className="cart-item-info">
                  {item.brand && (
                    <p className="cart-brand">
                      {item.brand}
                    </p>
                  )}

                  <h3>
                    {item.title || item.name || "Product"}
                  </h3>

                  <p className="cart-price">
                    {formatPrice(price)}
                  </p>

                  {/* Quantity Controls */}
                  <div className="quantity-controls">
                    <button
                      type="button"
                      onClick={() => decreaseQuantity(productId)}
                      aria-label={`Decrease quantity of ${item.title || item.name}`}
                      disabled={quantity <= 0}
                    >
                      −
                    </button>

                    <span aria-live="polite">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => increaseQuantity(productId)}
                      aria-label={`Increase quantity of ${item.title || item.name}`}
                      disabled={isMaxStockReached}
                      title={
                        isMaxStockReached
                          ? "Maximum available stock reached"
                          : "Increase quantity"
                      }
                    >
                      +
                    </button>
                  </div>

                  {isMaxStockReached && (
                    <p className="cart-stock-message">
                      Maximum available stock reached
                    </p>
                  )}

                  <p className="cart-item-subtotal">
                    Item Total: <strong>{formatPrice(itemSubtotal)}</strong>
                  </p>
                </div>

                {/* Remove Product */}
                <button
                  type="button"
                  className="remove-cart"
                  onClick={() => removeFromCart(productId)}
                  aria-label={`Remove ${item.title || item.name} from cart`}
                  title="Remove item"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <aside className="cart-summary">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>

            <strong>
              {formatPrice(safeTotalPrice)}
            </strong>
          </div>

          <div className="summary-row">
            <span>Delivery</span>

            <strong className="free">
              FREE
            </strong>
          </div>

          <hr />

          <div className="summary-total">
            <span>Total</span>

            <strong>
              {formatPrice(safeTotalPrice)}
            </strong>
          </div>

          <Link
            to="/checkout"
            className="checkout-btn"
          >
            Proceed to Checkout →
          </Link>

          <Link
            to="/products"
            className="continue-shopping-small"
          >
            ← Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default Cart;