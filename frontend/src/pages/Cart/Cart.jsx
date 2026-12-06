import React, { useContext } from "react";
import "./Cart.css";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Cart = () => {
  const {
    food_list,
    cartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    url,
  } = useContext(StoreContext);

  const navigate = useNavigate();

  const subtotal = getTotalCartAmount();
  const deliveryFee = subtotal === 0 ? 0 : 2;
  const total = subtotal + deliveryFee;
  const hasItems = food_list.some((item) => cartItems[item._id] > 0);

  const removeLineItem = async (itemId) => {
    const qty = cartItems[itemId] || 0;
    for (let i = 0; i < qty; i += 1) {
      await removeFromCart(itemId);
    }
  };

  const handleCheckout = () => {
    if (!hasItems || subtotal === 0) {
      toast.error("Your cart is empty.");
      return;
    }
    navigate("/order");
  };

  return (
    <div className="cart">
      <h2 className="cart-title">
        Your <span>Cart</span>
      </h2>

      <div className="cart-items">
        <div className="cart-items-title">
          <p>Image</p>
          <p>Name</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Total</p>
          <p>Remove</p>
        </div>
        <hr />

        {!hasItems ? (
          <div className="cart-empty">
            <p>Your cart is empty. Add some delicious food! 🍛</p>
          </div>
        ) : (
          food_list.map((item) => {
            const qty = cartItems[item._id] || 0;
            if (qty > 0) {
              return (
                <div key={item._id}>
                  <div className="cart-items-title cart-items-item">
                    <img src={url + "/images/" + item.image} alt={item.name} />
                    <p>{item.name}</p>
                    <p>₹{item.price}</p>
                    <p>
                      <span
                        onClick={() => removeFromCart(item._id)}
                        style={{ cursor: "pointer", padding: "0 6px" }}
                      >
                        −
                      </span>
                      {qty}
                      <span
                        onClick={() => addToCart(item._id)}
                        style={{ cursor: "pointer", padding: "0 6px" }}
                      >
                        +
                      </span>
                    </p>
                    <p>₹{item.price * qty}</p>
                    <p
                      onClick={() => removeLineItem(item._id)}
                      className="cross"
                    >
                      ×
                    </p>
                  </div>
                  <hr />
                </div>
              );
            }
            return null;
          })
        )}
      </div>

      <div className="cart-bottom">
        <div className="cart-total">
          <h2>Order Summary</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotal</p>
              <p>₹{subtotal}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>₹{deliveryFee}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>₹{total}</b>
            </div>
          </div>
          <button onClick={handleCheckout}>Proceed to Checkout →</button>
        </div>

        <div className="cart-promocode">
          <p className="cart-promocode-label">Have a promo code?</p>
          <p className="cart-promocode-sub">
            Enter your code below to get a discount
          </p>
          <div className="cart-promocode-input">
            <input type="text" placeholder="Enter promo code" />
            <button type="button" onClick={() => toast.info("Promo codes are not active yet.")}>
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;