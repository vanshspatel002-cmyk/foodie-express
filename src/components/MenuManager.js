import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './MenuManager.css';

const API = 'http://localhost:5000/api';

export default function MenuManager({ token }) {
  const [menu, setMenu] = useState([]);
  const [newItem, setNewItem] = useState({ name:'', price:0, description:'' });
  const mounted = useRef(true);

  // call fetchMenu inside the effect body so we don't return a Promise
  useEffect(() => {
    fetchMenu();
    return () => {
      mounted.current = false;
    };
  }, []);

  async function fetchMenu(){
    const res = await axios.get(API + '/menu');
    setMenu(res.data);
  }

  async function addItem(){
    await axios.post(API + '/menu', newItem, { headers: { Authorization: 'Bearer ' + token } });
    setNewItem({ name:'', price:0, description:'' });
    fetchMenu();
  }

  return (
    <div className="content-card">
      <h2>Menu Manager</h2>
      <div className="menu-manager-form">
        <div className="menu-form-row">
          <div className="menu-form-group">
            <label>Name</label>
            <input
              className="menu-input"
              placeholder="Item name"
              value={newItem.name}
              onChange={e=>setNewItem({...newItem, name:e.target.value})}
            />
          </div>
          <div className="menu-form-group">
            <label>Price</label>
            <input
              className="menu-input menu-price-input"
              type="number"
              placeholder="Price"
              value={newItem.price}
              onChange={e=>setNewItem({...newItem, price: Number(e.target.value)})}
            />
          </div>
          <div className="menu-form-group">
            <label>Description</label>
            <input
              className="menu-input"
              placeholder="Description"
              value={newItem.description}
              onChange={e=>setNewItem({...newItem, description:e.target.value})}
            />
          </div>
          <button className="menu-add-btn" onClick={addItem}>Add</button>
        </div>
      </div>
      <div className="menu-items-list">
        {menu.map(m => (
          <div key={m._id} className="menu-item-admin">
            <h4>{m.name}</h4>
            <div className="menu-item-price">₹{m.price}</div>
            <div className="menu-item-desc">{m.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
