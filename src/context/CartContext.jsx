
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext(null);

const CART_STORAGE_KEY = "auramart-cart";

function getProductId(product) {
  return String(product?.id ?? product?._id ?? "");
}

function normalizeCart(items) {
  if (!Array.isArray(items)) return [];

  return items
    .filter((item) => item && getProductId(item))
    .map((item) => ({
      ...item,
      id: getProductId(item),
      quantity: Math.max(
        1,
        Math.floor(Number(item.quantity) || 1)
      ),
      price: Math.max(0, Number(item.price) || 0),
      stock:
        item.stock === undefined || item.stock === null
          ? undefined
          : Math.max(0, Number(item.stock) || 0),
    }));
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);

  // Load saved cart before allowing localStorage writes.
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        setCartItems(normalizeCart(parsedCart));
      }
    } catch (error) {
      console.error("Cart data error:", error);

      localStorage.removeItem(CART_STORAGE_KEY);
      setCartItems([]);
    } finally {
      setIsCartLoaded(true);
    }
  }, []);

  // Save cart only after initial loading is complete.
  useEffect(() => {
    if (!isCartLoaded) return;

    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cartItems)
      );
    } catch (error) {
      console.error("Unable to save cart:", error);
    }
  }, [cartItems, isCartLoaded]);

  // Add product to cart.
  const addToCart = (product) => {
    const productId = getProductId(product);

    if (!productId) {
      console.error("Cannot add product without a valid ID.");
      return;
    }

    const stock =
      product.stock === undefined || product.stock === null
        ? Infinity
        : Math.max(0, Number(product.stock) || 0);

    if (stock <= 0) return;

    setCartItems((previousItems) => {
      const existingProduct = previousItems.find(
        (item) => getProductId(item) === productId
      );

      if (existingProduct) {
        if (existingProduct.quantity >= stock) {
          return previousItems;
        }

        return previousItems.map((item) =>
          getProductId(item) === productId
            ? {
                ...item,
                stock:
                  Number.isFinite(stock) ? stock : item.stock,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...previousItems,
        {
          ...product,
          id: productId,
          quantity: 1,
        },
      ];
    });
  };

  // Remove product from cart.
  const removeFromCart = (productId) => {
    const id = String(productId);

    setCartItems((previousItems) =>
      previousItems.filter(
        (item) => getProductId(item) !== id
      )
    );
  };

  // Increase product quantity without exceeding stock.
  const increaseQuantity = (productId) => {
    const id = String(productId);

    setCartItems((previousItems) =>
      previousItems.map((item) => {
        if (getProductId(item) !== id) return item;

        const stock =
          item.stock === undefined || item.stock === null
            ? Infinity
            : Math.max(0, Number(item.stock) || 0);

        if (item.quantity >= stock) return item;

        return {
          ...item,
          quantity: item.quantity + 1,
        };
      })
    );
  };

  // Decrease quantity and remove product at zero.
  const decreaseQuantity = (productId) => {
    const id = String(productId);

    setCartItems((previousItems) =>
      previousItems
        .map((item) =>
          getProductId(item) === id
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Clear entire cart.
  const clearCart = () => {
    setCartItems([]);
  };

  // Total quantity of all products.
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Total cart price.
  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        totalItems,
        totalPrice,
        isCartLoaded,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside a CartProvider."
    );
  }

  return context;
}
