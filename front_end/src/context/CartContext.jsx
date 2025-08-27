import React, {
  createContext,
  useReducer,
  useEffect,
  useContext,
  useState,
} from "react";
import { useUser } from "./UserContext";
import axios from "@/utils/axios.customize";

export const CartContext = createContext();

export const useCart = () => useContext(CartContext);

const initialState = {
  items: [],
  totalQuantity: 0,
  totalPrice: 0,
};

const loadCartFromStorage = () => {
  try {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      return JSON.parse(savedCart);
    }
  } catch (error) {
    console.error("Error loading cart from storage:", error);
  }
  return initialState;
};

function cartReducer(state, action) {
  let updatedItems;
  let newTotalQuantity;
  let newTotalPrice;

  switch (action.type) {
    case "ADD_ITEM":
      const existingItemIndex = state.items.findIndex(
        (item) =>
          item.productId === action.payload.productId &&
          item.variationId === action.payload.variationId
      );

      if (existingItemIndex >= 0) {
        updatedItems = [...state.items];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity:
            updatedItems[existingItemIndex].quantity + action.payload.quantity,
        };
      } else {
        updatedItems = [...state.items, action.payload];
      }

      newTotalQuantity = updatedItems.reduce(
        (total, item) => total + item.quantity,
        0
      );
      newTotalPrice = updatedItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );

      return {
        ...state,
        items: updatedItems,
        totalQuantity: newTotalQuantity,
        totalPrice: newTotalPrice,
      };

    case "REMOVE_ITEM":
      updatedItems = state.items.filter(
        (item) =>
          !(
            item.productId === action.payload.productId &&
            item.variationId === action.payload.variationId
          )
      );

      newTotalQuantity = updatedItems.reduce(
        (total, item) => total + item.quantity,
        0
      );
      newTotalPrice = updatedItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );

      return {
        ...state,
        items: updatedItems,
        totalQuantity: newTotalQuantity,
        totalPrice: newTotalPrice,
      };

    case "UPDATE_QUANTITY":
      updatedItems = state.items.map((item) => {
        if (
          item.productId === action.payload.productId &&
          item.variationId === action.payload.variationId
        ) {
          return {
            ...item,
            quantity: action.payload.quantity,
          };
        }
        return item;
      });

      newTotalQuantity = updatedItems.reduce(
        (total, item) => total + item.quantity,
        0
      );
      newTotalPrice = updatedItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );

      return {
        ...state,
        items: updatedItems,
        totalQuantity: newTotalQuantity,
        totalPrice: newTotalPrice,
      };

    case "CLEAR_CART":
      return {
        ...initialState,
      };

    case "SET_CART":
      return {
        ...action.payload,
      };

    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const { user } = useUser();
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCart = async () => {
      setIsLoading(true);

      if (user) {
        try {
          const response = await axios.get("/api/cart");
          dispatch({ type: "SET_CART", payload: response.data });
        } catch (error) {
          console.error("Error loading cart from API:", error);

          const localCart = loadCartFromStorage();
          dispatch({ type: "SET_CART", payload: localCart });
        }
      } else {
        const localCart = loadCartFromStorage();
        dispatch({ type: "SET_CART", payload: localCart });
      }

      setIsLoading(false);
    };

    loadCart();
  }, [user]);

  useEffect(() => {
    if (isLoading) return;

    const saveCart = async () => {
      if (user) {
        try {
          await axios.post("/api/cart", state);
        } catch (error) {
          console.error("Error saving cart to API:", error);
        }
      }

      localStorage.setItem("cart", JSON.stringify(state));
    };

    saveCart();
  }, [state, user, isLoading]);

  const addToCart = (product, variation, quantity = 1) => {
    dispatch({
      type: "ADD_ITEM",
      payload: {
        productId: product._id,
        variationId: variation._id,
        name: product.name,
        price: variation.price || product.price,
        image: product.images[0],
        color: variation.color,
        size: variation.size,
        quantity: quantity,
      },
    });
  };

  const removeFromCart = (productId, variationId) => {
    dispatch({
      type: "REMOVE_ITEM",
      payload: { productId, variationId },
    });
  };

  const updateQuantity = (productId, variationId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, variationId);
    } else {
      dispatch({
        type: "UPDATE_QUANTITY",
        payload: { productId, variationId, quantity },
      });
    }
  };

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" });
    if (user) {
      try {
        axios.delete("/api/cart");
      } catch (error) {
        console.error("Error clearing cart from API:", error);
      }
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartState: state,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isLoading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
