
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Orders.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState("");
  const [cancelError, setCancelError] = useState("");

  const getToken = () =>
    localStorage.getItem("auramart-token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    localStorage.getItem("auramartToken");

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClass = (status) => {
    return String(status || "Placed")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
  };

  const canCancelOrder = (status) => {
    return ["placed", "confirmed", "processing"].includes(
      String(status || "").trim().toLowerCase()
    );
  };

  const fetchOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const token = getToken();

      if (!token) {
        setOrders([]);
        setError("Please log in to view your orders.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/orders/my-orders`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error("Invalid response from server.");
      }

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || "Unable to load your orders."
        );
      }

      const fetchedOrders = Array.isArray(data)
        ? data
        : data.orders || data.data || [];

      if (!Array.isArray(fetchedOrders)) {
        throw new Error("Invalid orders data received from server.");
      }

      const formattedOrders = fetchedOrders.map(
        (order, orderIndex) => ({
          id: order._id || order.id || `order-${orderIndex}`,

          date: order.createdAt || null,

          status: order.orderStatus || order.status || "Placed",

          paymentMethod: order.paymentMethod || "COD",

          paymentStatus: order.paymentStatus || "Pending",

          subtotal: Number(order.subtotal || 0),

          shippingCharge: Number(order.shippingCharge || 0),

          total: Number(
            order.totalAmount ?? order.total ?? 0
          ),

          shippingAddress: order.shippingAddress || {},

          items: (order.items || []).map((item, index) => ({
            id:
              item._id ||
              item.productId?._id ||
              item.productId ||
              `item-${index}`,

            title: item.name || item.title || "Product",

            image: item.image || "",

            price: Number(item.price || 0),

            quantity: Number(item.quantity || 1),
          })),
        })
      );

      setOrders(formattedOrders);
    } catch (err) {
      console.error("Fetch orders error:", err);

      setError(
        err.message || "Unable to load your orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (order) => {
    if (!canCancelOrder(order.status)) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${order.id}?\n\nNo cancellation charges will be applied.`
    );

    if (!confirmed) return;

    try {
      setCancellingOrderId(order.id);
      setCancelError("");

      const token = getToken();

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/api/orders/${order.id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error("Invalid response from server.");
      }

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || "Unable to cancel this order."
        );
      }

      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item.id === order.id
            ? {
                ...item,
                status: "Cancelled",
              }
            : item
        )
      );
    } catch (err) {
      console.error("Cancel order error:", err);

      setCancelError(
        err.message || "Something went wrong while cancelling the order."
      );
    } finally {
      setCancellingOrderId("");
    }
  };

  // LOADING STATE

  if (loading) {
    return (
      <main className="orders-page">
        <section className="orders-header">
          <p>YOUR AURAMART ACCOUNT</p>
          <h1>My Orders</h1>
          <span>Loading your orders...</span>
        </section>

        <div className="orders-loading">
          <div className="orders-spinner"></div>
          <p>Fetching your latest purchases...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="orders-page">

      {/* HEADER */}

      <section className="orders-header">
        <p>YOUR AURAMART ACCOUNT</p>

        <h1>My Orders</h1>

        <span>
          View and track all your AuraMart purchases.
        </span>

        {!error && orders.length > 0 && (
          <div className="orders-header-actions">
            <span className="orders-count">
              {orders.length} Order{orders.length !== 1 ? "s" : ""}
            </span>

            <button
              type="button"
              className="orders-refresh-btn"
              onClick={() => fetchOrders(true)}
              disabled={refreshing || Boolean(cancellingOrderId)}
            >
              {refreshing ? "Refreshing..." : "↻ Refresh Orders"}
            </button>
          </div>
        )}
      </section>

      {/* ERROR STATE */}

      {error ? (
        <section className="no-orders">
          <div>⚠️</div>

          <h2>Couldn't Load Orders</h2>

          <p>{error}</p>

          <button
            type="button"
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
          >
            {refreshing ? "Trying Again..." : "Try Again"}
          </button>

          <p>
            Please check your login and make sure the
            backend server is running.
          </p>

          {!getToken() && (
            <Link to="/login">Go to Login →</Link>
          )}
        </section>

      ) : orders.length === 0 ? (

        /* EMPTY STATE */

        <section className="no-orders">
          <div>📦</div>

          <h2>No Orders Yet</h2>

          <p>
            You haven't placed any orders yet.
            Your purchases will appear here.
          </p>

          <Link to="/products">
            Start Shopping →
          </Link>
        </section>

      ) : (

        /* ORDERS LIST */

        <section className="orders-list">

          {orders.map((order) => (
            <article className="order-card" key={order.id}>

              {/* ORDER HEADER */}

              <div className="order-top">

                <div className="order-meta">
                  <span>ORDER ID</span>

                  <strong title={order.id}>
                    #{order.id}
                  </strong>
                </div>

                <div className="order-meta">
                  <span>ORDER DATE</span>

                  <strong>
                    {formatDate(order.date)}
                  </strong>
                </div>

                <div className="order-status">
                  <span className="status-label">
                    ORDER STATUS
                  </span>

                  <span
                    className={`status-badge status-${getStatusClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

              </div>

              {/* CANCELLATION ERROR */}

              {cancelError &&
                cancellingOrderId === "" &&
                canCancelOrder(order.status) && (
                  <div className="order-cancel-error" role="alert">
                    {cancelError}
                  </div>
                )}

              {/* ORDER ITEMS */}

              <div className="order-products">

                <h3 className="order-section-heading">
                  Ordered Products
                </h3>

                {order.items.length > 0 ? (
                  order.items.map((item) => (
                    <div
                      className="order-product"
                      key={item.id}
                    >

                      <div className="order-product-image">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              e.currentTarget.parentElement.classList.add(
                                "image-placeholder"
                              );
                              e.currentTarget.parentElement.textContent = "📦";
                            }}
                          />
                        ) : (
                          <div className="image-placeholder">
                            📦
                          </div>
                        )}
                      </div>

                      <div className="order-product-info">
                        <h3>{item.title}</h3>

                        <p>Quantity: {item.quantity}</p>

                        <span>
                          Unit Price: ₹{formatPrice(item.price)}
                        </span>
                      </div>

                      <strong className="order-product-price">
                        ₹
                        {formatPrice(
                          item.price * item.quantity
                        )}
                      </strong>

                    </div>
                  ))
                ) : (
                  <p>No product details available.</p>
                )}

              </div>

              {/* DELIVERY ADDRESS */}

              <div className="order-delivery">

                <h3>📍 Delivery Address</h3>

                <p>
                  <strong>
                    {order.shippingAddress.fullName || "Customer"}
                  </strong>
                </p>

                <p>
                  {order.shippingAddress.address || ""}
                </p>

                <p>
                  {[
                    order.shippingAddress.city,
                    order.shippingAddress.state,
                    order.shippingAddress.pincode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                {order.shippingAddress.phone && (
                  <p>
                    Mobile: {order.shippingAddress.phone}
                  </p>
                )}

              </div>

              {/* ORDER FOOTER */}

              <div className="order-bottom">

                <div className="order-payment-info">

                  <div>
                    <span>Payment Method</span>

                    <strong>
                      {order.paymentMethod}
                    </strong>
                  </div>

                  <div>
                    <span>Payment Status</span>

                    <strong
                      className={`payment-status status-${getStatusClass(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus}
                    </strong>
                  </div>

                  <div>
                    <span>Order Placed</span>

                    <strong>
                      {formatDateTime(order.date)}
                    </strong>
                  </div>

                </div>

                <div className="order-total">
                  <span>Total Amount</span>

                  <strong>
                    ₹{formatPrice(order.total)}
                  </strong>
                </div>

              </div>

              {/* CUSTOMER ORDER CANCELLATION */}

              {canCancelOrder(order.status) && (
                <div className="order-cancel-section">

                  <p>
                    Need to cancel this order? You can cancel it
                    before it gets shipped.
                  </p>

                  <button
                    type="button"
                    className="order-cancel-btn"
                    onClick={() => handleCancelOrder(order)}
                    disabled={Boolean(cancellingOrderId)}
                  >
                    {cancellingOrderId === order.id
                      ? "Cancelling..."
                      : "Cancel Order"}
                  </button>

                  <span>
                    Cancellation charges: ₹0
                  </span>

                </div>
              )}

              {String(order.status).toLowerCase() === "cancelled" && (
                <div className="order-cancelled-message">
                  <strong>✓ Order Cancelled</strong>
                  <p>
                    This order has been cancelled.
                  </p>
                </div>
              )}

              {["shipped", "delivered"].includes(
                String(order.status).toLowerCase()
              ) && (
                <div className="order-support-message">
                  <p>
                    This order can no longer be cancelled online.
                    Please contact customer support for assistance.
                  </p>
                </div>
              )}

            </article>
          ))}

        </section>
      )}

    </main>
  );
}

export default Orders;
