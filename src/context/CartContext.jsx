
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext(null);

const CART_STORAGE_KEY = "auramart-cart";

// =====================================================
// HELPERS
// =====================================================

function getProductId(product) {
  const id = product?.id ?? product?._id;
  return id ? String(id) : "";
}

function getValidNumber(value, fallback = 0) {
  const number = Number(value);

  return Number.isFinite(number) && number >= 0
    ? number
    : fallback;
}

function getValidStock(product) {
  if (product?.stock === undefined || product?.stock === null) {
    return null;
  }

  const stock = Number(product.stock);

  return Number.isFinite(stock) && stock >= 0
    ? Math.floor(stock)
    : null;
}

function normalizeCart(items) {
  if (!Array.isArray(items)) return [];

  return items
    .filter((item) => item && getProductId(item))
    .map((item) => {
      const stock = getValidStock(item);

      const quantity = Math.max(
        1,
        Math.floor(getValidNumber(item.quantity, 1))
      );

      return {
        ...item,
        id: getProductId(item),
        quantity:
          stock !== null && stock > 0
            ? Math.min(quantity, stock)
            : 1,
        price: getValidNumber(item.price),
        stock: stock === null ? undefined : stock,
      };
    });
}


// =====================================================
// CART PROVIDER
// =====================================================

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);


  // ===================================================
  // LOAD CART FROM LOCAL STORAGE
  // ===================================================

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        setCartItems(normalizeCart(parsedCart));
      }
    } catch (error) {
      console.error("Cart loading error:", error);

      try {
        localStorage.removeItem(CART_STORAGE_KEY);
      } catch (storageError) {
        console.error("Unable to clear invalid cart:", storageError);
      }

      setCartItems([]);
    } finally {
      setIsCartLoaded(true);
    }
  }, []);


  // ===================================================
  // SAVE CART TO LOCAL STORAGE
  // ===================================================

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


  // ===================================================
  // ADD PRODUCT TO CART
  // ===================================================

  const addToCart = (product) => {
    if (!isCartLoaded || !product) return false;

    const productId = getProductId(product);
    const stock = getValidStock(product);

    if (!productId || stock === null || stock <= 0) {
      return false;
    }

    const existingProduct = cartItems.find(
      (item) => getProductId(item) === productId
    );

    if (existingProduct && existingProduct.quantity >= stock) {
      return false;
    }

    setCartItems((previousItems) => {
      const existing = previousItems.find(
        (item) => getProductId(item) === productId
      );

      if (existing) {
        if (existing.quantity >= stock) {
          return previousItems;
        }

        return previousItems.map((item) =>
          getProductId(item) === productId
            ? {
                ...item,
                stock,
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
          price: getValidNumber(product.price),
          stock,
          quantity: 1,
        },
      ];
    });

    return true;
  };


  // ===================================================
  // REMOVE PRODUCT
  // ===================================================

  const removeFromCart = (productId) => {
    if (!isCartLoaded) return;

    const id = String(productId);

    setCartItems((previousItems) =>
      previousItems.filter(
        (item) => getProductId(item) !== id
      )
    );
  };


  // ===================================================
  // INCREASE QUANTITY
  // ===================================================

  const increaseQuantity = (productId) => {
    if (!isCartLoaded) return;

    const id = String(productId);

    setCartItems((previousItems) =>
      previousItems.map((item) => {
        if (getProductId(item) !== id) return item;

        const stock = getValidStock(item);

        if (stock === null || item.quantity >= stock) {
          return item;
        }

        return {
          ...item,
          quantity: item.quantity + 1,
        };
      })
    );
  };


  // ===================================================
  // DECREASE QUANTITY
  // ===================================================

  const decreaseQuantity = (productId) => {
    if (!isCartLoaded) return;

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


  // ===================================================
  // CLEAR CART
  // ===================================================

  const clearCart = () => {
    if (!isCartLoaded) return;

    setCartItems([]);
  };


  // ===================================================
  // TOTAL ITEMS
  // ===================================================

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );


  // ===================================================
  // TOTAL PRICE
  // ===================================================

  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );


  // ===================================================
  // CONTEXT VALUE
  // ===================================================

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


// =====================================================
// CUSTOM CART HOOK
// =====================================================

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside a CartProvider."
    );
  }

  return context;
}
