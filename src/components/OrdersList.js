import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './OrdersList.css';

const API = 'http://localhost:5000/api';

export default function OrdersList({ token, socket }) {
  const [orders, setOrders] = useState([]);
  const mounted = useRef(true);

  useEffect(()=>{
    fetchOrders();
    if (socket) {
      socket.on('newOrder', (order) => {
        if (mounted.current) setOrders(prev => [order, ...prev]);
      });
      socket.on('orderUpdated', (order) => {
        if (mounted.current) setOrders(prev => prev.map(o => o._id === order._id ? order : o));
      });
    }
    return () => {
      mounted.current = false;
      if (socket) {
        socket.off('newOrder');
        socket.off('orderUpdated');
      }
    };
  },[socket]);

  const fetchOrders = async () => {
    const res = await axios.get(API + '/orders', { headers: { Authorization: 'Bearer ' + token } });
    setOrders(res.data);
  };

  const updateStatus = async (id, status) => {
    await axios.put(API + `/orders/${id}/status`, { status }, { headers: { Authorization: 'Bearer ' + token } });
    fetchOrders();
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
    <div className="content-card">
      <h2>Orders</h2>
      {orders.map(o => (
        <div key={o._id} className="order-card">
          <div className="order-header">
            <span className="order-id">Order #{o._id.slice(-6)}</span>
            <span className="order-price">₹{o.totalPrice}</span>
            <span className={`order-status ${getStatusClass(o.status)}`}>{o.status.replace('_', ' ')}</span>
          </div>
          <div className="order-address">Address: {o.address}</div>
          <div className="order-items">
            {o.items.map(it => <div key={it.menuItemId} className="order-item">{it.name} x {it.qty}</div>)}
          </div>
          <div className="order-actions">
            <button className="btn-status preparing" onClick={()=>updateStatus(o._id,'preparing')}>Preparing</button>
            <button className="btn-status out_for_delivery" onClick={()=>updateStatus(o._id,'out_for_delivery')}>Out for delivery</button>
            <button className="btn-status delivered" onClick={()=>updateStatus(o._id,'delivered')}>Delivered</button>
          </div>
        </div>
      ))}
    </div>
  );
}
