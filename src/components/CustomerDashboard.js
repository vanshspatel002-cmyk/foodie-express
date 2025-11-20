import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api';

export default function CustomerDashboard({ token, socket }) {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [upiId, setUpiId] = useState('');
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    fetchMenu();
    fetchOrders();
    return () => {
      mounted.current = false;
    };
  }, []);

  const fetchMenu = async () => {
    const res = await axios.get(API + '/menu');
    setMenu(res.data.map(item => ({ ...item, qty: 1 })));
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get(API + '/orders', { headers: { Authorization: 'Bearer ' + token } });
      setOrders(res.data);
    } catch (e) {}
  };

  const addToCart = (item) => {
    const found = cart.find(c => c._id === item._id);
    if (found) {
      setCart(cart.map(c => c._id === item._id ? { ...c, qty: c.qty + item.qty } : c));
    } else {
      setCart([...cart, { ...item, qty: item.qty }]);
    }
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const total = () => cart.reduce((s, c) => s + c.price * c.qty, 0);

  const placeOrder = async () => {
    try {
      const payload = {
        items: cart.map(c => ({ menuItemId: c._id, name: c.name, price: c.price, qty: c.qty })),
        totalPrice: total(),
        restaurantId: menu[0]?.restaurantId,
        address
      };
      const res = await axios.post(API + '/orders', payload, { headers: { Authorization: 'Bearer ' + token } });
      alert('Order placed: ' + res.data._id);
      setCart([]);
      fetchOrders();
    } catch (e) {
      alert('Error placing order');
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'placed': return 'status-placed';
      case 'preparing': return 'status-preparing';
      case 'out_for_delivery': return 'status-out_for_delivery';
      case 'delivered': return 'status-delivered';
      case 'cancelled': return 'status-cancelled';
      default: return '';
    }
  };

  return (
    <div>
      <div className="content-card">
        <h2>Menu</h2>
        <div className="menu-grid">
          {menu.map(item => (
            <div key={item._id} className="menu-item">
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <div className="price">₹{item.price}</div>
              <div className="quantity-controls">
                <input
                  type="number"
                  min="1"
                  value={item.qty}
                  onChange={e => setMenu(menu.map(m => m._id === item._id ? { ...m, qty: Number(e.target.value) } : m))}
                />
                <button className="btn-add-cart" onClick={() => addToCart(item)}>Add to Cart</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="content-card">
        <h2>Cart</h2>
        {cart.length === 0 ? (
          <p>Your cart is empty</p>
        ) : (
          <div>
            {cart.map((c, index) => (
              <div key={index} className="cart-item">
                <span>{c.name} x {c.qty} = ₹{c.qty * c.price}</span>
                <button onClick={() => removeFromCart(index)}>Remove</button>
              </div>
            ))}
            <div className="cart-total">
              Total: ₹{total()}
            </div>
            <input
              className="address-input"
              placeholder="Delivery Address"
              value={address}
              onChange={e => setAddress(e.target.value)}
            />

            <div className="payment-section">
              <h3>Payment Method</h3>
              <div className="payment-options">
                <label>
                  <input
                    type="radio"
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={e => setPaymentMethod(e.target.value)}
                  />
                  Cash on Delivery
                </label>
                <label>
                  <input
                    type="radio"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={e => setPaymentMethod(e.target.value)}
                  />
                  UPI
                </label>
                <label>
                  <input
                    type="radio"
                    value="qr"
                    checked={paymentMethod === 'qr'}
                    onChange={e => setPaymentMethod(e.target.value)}
                  />
                  QR Code
                </label>
              </div>

              {paymentMethod === 'upi' && (
                <div className="upi-section">
                  <input
                    type="text"
                    placeholder="Enter UPI ID (e.g., user@paytm)"
                    value={upiId}
                    onChange={e => setUpiId(e.target.value)}
                    className="address-input"
                  />
                </div>
              )}

              {paymentMethod === 'qr' && (
                <div className="qr-section">
                  <p>Scan QR code to pay:</p>
                  <div className="qr-placeholder">
                    <div className="qr-code">
                      <img
                        src="/qr.png"
                        alt="Payment QR Code"
                        style={{ width: '100%', height: '100%', borderRadius: '8px' }}
                      />
                      <small>Payment Amount: ₹{total()}</small>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button className="btn-place-order" onClick={placeOrder}>Place Order</button>
          </div>
        )}
      </div>

      <div className="content-card">
        <h2>Your Orders</h2>
        {orders.length === 0 ? (
          <p>No orders yet</p>
        ) : (
          <div>
            {orders.map(o => (
              <div key={o._id} className="order-item">
                <span><strong>#{o._id.slice(-6)}</strong> - ₹{o.totalPrice}</span>
                <span className={`order-status ${getStatusClass(o.status)}`}>{o.status.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
