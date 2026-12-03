
import { Link, useNavigate } from "react-router-dom";
import { useState, useRef } from "react";
import { useCart } from "../context/CartContext";
import "./Checkout.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function Checkout() {
  const navigate = useNavigate();
  const { cartItems, totalPrice, clearCart } = useCart();

  const orderLock = useRef(false);

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    mobile: "",
    address: "",
    city: "",
    state: "",
    pin: "",
  });

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    if (name === "mobile") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    if (name === "pin") {
      updatedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    setFormData((previous) => ({
      ...previous,
      [name]: updatedValue,
    }));

    setErrorMessage("");
  };

  const validateForm = () => {
    const { fullName, mobile, address, city, state, pin } = formData;

    if (
      !fullName.trim() ||
      !mobile.trim() ||
      !address.trim() ||
      !city.trim() ||
      !state.trim() ||
      !pin.trim()
    ) {
      return "Please fill in all delivery details.";
    }

    if (fullName.trim().length < 3) {
      return "Please enter a valid full name.";
    }

    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      return "Please enter a valid 10-digit Indian mobile number.";
    }

    if (!/^[1-9]\d{5}$/.test(pin.trim())) {
      return "Please enter a valid 6-digit PIN code.";
    }

    if (address.trim().length < 8) {
      return "Please enter a more complete delivery address.";
    }

    if (city.trim().length < 2 || state.trim().length < 2) {
      return "Please enter a valid city and state.";
    }

    return "";
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (orderLock.current) return;

    setErrorMessage("");

    if (cartItems.length === 0) {
      setErrorMessage("Your cart is empty. Please add products first.");
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const outOfStockItem = cartItems.find((item) => {
      const stock = Number(item.stock);

      return (
        Number.isFinite(stock) &&
        stock >= 0 &&
        Number(item.quantity) > stock
      );
    });

    if (outOfStockItem) {
      setErrorMessage(
        `${outOfStockItem.title || outOfStockItem.name} has insufficient stock. Please update your cart.`
      );
      return;
    }

    const token =
      localStorage.getItem("auramart-token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("authToken") ||
      localStorage.getItem("auramartToken");

    if (!token) {
      navigate("/login");
      return;
    }

    const items = cartItems.map((item) => ({
      productId: item.productId || item._id || item.id,
      quantity: Number(item.quantity),
    }));

    if (
      items.some(
        (item) =>
          !item.productId ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
      )
    ) {
      setErrorMessage(
        "Invalid cart information. Please refresh your cart and try again."
      );
      return;
    }

    // Online payment is not enabled until a payment gateway is integrated.
    const orderData = {
      items,
      shippingAddress: {
        fullName: formData.fullName.trim(),
        phone: formData.mobile.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pin.trim(),
      },
      paymentMethod: "COD",
    };

    orderLock.current = true;
    setIsPlacingOrder(true);

    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
      });

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error("Invalid response from server. Please try again.");
      }

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || "Unable to place your order."
        );
      }

      clearCart();

      alert("🎉 Order placed successfully!");

      navigate("/orders");
    } catch (error) {
      console.error("Place order error:", error);

      setErrorMessage(
        error.message || "Something went wrong. Please try again."
      );

      orderLock.current = false;
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <main className="checkout-empty">
        <div className="checkout-empty-card">
          <div className="checkout-empty-icon">🛒</div>

          <h1>Your Cart is Empty</h1>

          <p>
            Add some products to your cart before proceeding
            to checkout.
          </p>

          <Link to="/products" className="checkout-shop-btn">
            Browse Products →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <section className="checkout-header">
        <p className="checkout-eyebrow">SECURE CHECKOUT</p>

        <h1>Complete Your Order</h1>

        <p className="checkout-subtitle">
          Enter your delivery details and confirm your order.
        </p>
      </section>

      <form className="checkout-layout" onSubmit={handlePlaceOrder}>
        <div className="checkout-left">

          {/* DELIVERY ADDRESS */}

          <section className="checkout-card">
            <div className="checkout-card-title">
              <div className="title-icon">📍</div>

              <div>
                <h2>Delivery Address</h2>
                <p>Where should we deliver your order?</p>
              </div>
            </div>

            <div className="checkout-form-grid">
              <div className="checkout-field full-width">
                <label htmlFor="fullName">Full Name</label>

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  maxLength={60}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="mobile">Mobile Number</label>

                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  value={formData.mobile}
                  onChange={handleChange}
                  autoComplete="tel-national"
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="pin">PIN Code</label>

                <input
                  id="pin"
                  name="pin"
                  type="text"
                  inputMode="numeric"
                  placeholder="6-digit PIN"
                  maxLength={6}
                  value={formData.pin}
                  onChange={handleChange}
                  autoComplete="postal-code"
                  required
                />
              </div>

              <div className="checkout-field full-width">
                <label htmlFor="address">Address</label>

                <textarea
                  id="address"
                  name="address"
                  placeholder="House no., street, area"
                  value={formData.address}
                  onChange={handleChange}
                  rows={3}
                  maxLength={250}
                  autoComplete="street-address"
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="city">City</label>

                <input
                  id="city"
                  name="city"
                  type="text"
                  placeholder="Enter your city"
                  value={formData.city}
                  onChange={handleChange}
                  maxLength={60}
                  autoComplete="address-level2"
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="state">State</label>

                <input
                  id="state"
                  name="state"
                  type="text"
                  placeholder="Enter your state"
                  value={formData.state}
                  onChange={handleChange}
                  maxLength={60}
                  autoComplete="address-level1"
                  required
                />
              </div>
            </div>
          </section>

          {/* PAYMENT METHOD */}

          <section className="checkout-card">
            <div className="checkout-card-title">
              <div className="title-icon">💳</div>

              <div>
                <h2>Payment Method</h2>
                <p>Select your available payment method.</p>
              </div>
            </div>

            <div className="payment-options">

              <label className="payment-option disabled">
                <input
                  type="radio"
                  name="payment"
                  value="upi"
                  disabled
                />

                <div className="payment-icon">📱</div>

                <div className="payment-info">
                  <strong>UPI</strong>
                  <span>Google Pay / PhonePe / Paytm</span>
                  <small className="payment-unavailable">
                    Coming Soon
                  </small>
                </div>
              </label>

              <label className="payment-option disabled">
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  disabled
                />

                <div className="payment-icon">💳</div>

                <div className="payment-info">
                  <strong>Credit / Debit Card</strong>
                  <span>Online card payment</span>
                  <small className="payment-unavailable">
                    Coming Soon
                  </small>
                </div>
              </label>

              <label className="payment-option selected">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked
                  readOnly
                  disabled
                />

                <div className="payment-icon">💵</div>

                <div className="payment-info">
                  <strong>Cash on Delivery</strong>
                  <span>Pay when your order arrives</span>
                </div>
              </label>

            </div>

            <p className="secure-note">
              Cash on Delivery is currently available.
              Online payments will be enabled soon.
            </p>
          </section>
        </div>

        {/* ORDER SUMMARY */}

        <aside className="checkout-summary">
          <div className="summary-card">
            <div className="summary-header">
              <div>
                <p>YOUR ORDER</p>
                <h2>Order Summary</h2>
              </div>

              <span>
                {cartItems.length} item
                {cartItems.length !== 1 ? "s" : ""}
              </span>
            </div>

            <div className="summary-products">
              {cartItems.map((item) => (
                <div
                  className="summary-product"
                  key={item.productId || item._id || item.id}
                >
                  <div className="summary-product-image">
                    <img
                      src={item.image || "/products/placeholder.png"}
                      alt={item.title || item.name}
                    />
                  </div>

                  <div className="summary-product-info">
                    <h3>{item.title || item.name}</h3>

                    <p>{item.brand}</p>

                    <span>Qty: {item.quantity}</span>
                  </div>

                  <strong>
                    ₹
                    {formatPrice(
                      Number(item.price) * Number(item.quantity)
                    )}
                  </strong>
                </div>
              ))}
            </div>

            <div className="summary-pricing">
              <div className="price-row">
                <span>Subtotal</span>
                <strong>₹{formatPrice(totalPrice)}</strong>
              </div>

              <div className="price-row">
                <span>Delivery</span>
                <strong className="free-text">FREE</strong>
              </div>

              <div className="price-row">
                <span>Discount</span>
                <strong className="discount-text">− ₹0</strong>
              </div>
            </div>

            <div className="summary-total">
              <span>Total Amount</span>
              <strong>₹{formatPrice(totalPrice)}</strong>
            </div>

            {errorMessage && (
              <div className="checkout-error" role="alert">
                ⚠️ {errorMessage}
              </div>
            )}

            <button
              type="submit"
              className="place-order-btn"
              disabled={isPlacingOrder}
            >
              {isPlacingOrder
                ? "Placing Order..."
                : "🔒 Place Order"}
            </button>

            <p className="secure-note">
              🔒 Your order details will be submitted securely.
            </p>

            <Link to="/cart" className="back-cart">
              ← Back to Cart
            </Link>
          </div>
        </aside>
      </form>
    </main>
  );
}

export default Checkout;
