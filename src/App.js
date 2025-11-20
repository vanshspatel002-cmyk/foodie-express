import React, { useState, useEffect, useRef } from 'react';
import OrdersList from './components/OrdersList';
import MenuManager from './components/MenuManager';
import CustomerDashboard from './components/CustomerDashboard';
import axios from 'axios';
import { io } from 'socket.io-client';
import './App.css';

const API = 'http://localhost:5000/api';

function App(){
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [socket, setSocket] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const mounted = useRef(true);

  useEffect(()=>{
    if (token && user) {
      const s = io('http://localhost:5000');
      s.on('connect', ()=> {
        console.log('connected', s.id);
        s.emit('joinRoom', user.id); // join user's room
        if (user.role === 'restaurant') s.emit('joinRoom', user.id); // restaurant room
      });
      s.on('newOrder', (order)=> console.log('New order', order));
      setSocket(s);
      return () => {
        mounted.current = false;
        if (s) {
          s.disconnect();
        }
      };
    }
  },[token, user]);

  const register = async (name, email, password, role, restaurantName) => {
    try {
      const res = await axios.post(API + '/auth/register', { name, email, password, role, restaurantName });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
      setShowRegister(false);
      alert('Registered successfully! Please login to continue.');
      setShowLogin(true);
    } catch (error) {
      if (error.response && error.response.status === 400) {
        alert(error.response.data.msg || 'Registration failed. Please check your inputs.');
      } else {
        alert('An error occurred during registration. Please try again.');
      }
    }
  };

  const login = async (email,password) => {
    try {
      const res = await axios.post(API + '/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
      setShowLogin(false);
    } catch (error) {
      if (error.response && error.response.status === 400) {
        alert(error.response.data.msg || 'Login failed. Please check your credentials.');
      } else {
        alert('An error occurred during login. Please try again.');
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setShowRegister(false);
    setShowLogin(false);
  };

  if (!token) {
    return (
      <div className="app-container">
        <div className="home-page">
          <div className="welcome-section">
            <h1>Welcome to TastyDash</h1>
            <marquee> TastyDash 🍔 TastyDash 🍔 TastyDash 🍔 TastyDash 🍔 TastyDash 🍔</marquee>
            <p>Your favorite food delivery app</p>
            <div className="home-buttons">
              <button className="btn-primary" onClick={() => { setShowRegister(true); setShowLogin(false); }}>Register</button>
              <button className="btn-secondary" onClick={() => { setShowLogin(true); setShowRegister(false); }}>Login</button>
            </div>
          </div>

          {showRegister && <RegisterForm onRegister={register} />}
          {showLogin && <LoginForm onLogin={login} />}
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>TastyDash - {user.role === 'restaurant' ? 'Restaurant Dashboard' : 'Customer'}</h1>
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>

        {user.role === 'restaurant' ? (
          <div>
            <div className="content-card">
              <p>Welcome, {user.name} ({user.restaurantName})</p>
            </div>
            <OrdersList token={token} socket={socket} />
            <MenuManager token={token} />
          </div>
        ) : (
          <CustomerDashboard token={token} socket={socket} />
        )}
      </div>
    </div>
  );
}

function RegisterForm({ onRegister }){
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [restaurantName, setRestaurantName] = useState('');

  return (
    <div className="form-container">
      <h2>Register</h2>
      <div className="form-group">
        <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
      </div>
      <div className="form-group">
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      </div>
      <div className="form-group">
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
      </div>
      <div className="form-group">
        <select value={role} onChange={e=>setRole(e.target.value)}>
          <option value="customer">Customer</option>
          <option value="restaurant">Restaurant</option>
        </select>
      </div>
      {role === 'restaurant' && (
        <div className="form-group">
          <input placeholder="Restaurant Name" value={restaurantName} onChange={e=>setRestaurantName(e.target.value)} />
        </div>
      )}
      <button className="btn-primary" onClick={()=>onRegister(name, email, password, role, restaurantName)}>Register</button>
    </div>
  );
}

function LoginForm({ onLogin }){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  return (
    <div className="form-container">
      <h2>Login</h2>
      <div className="form-group">
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      </div>
      <div className="form-group">
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
      </div>
      <button className="btn-primary" onClick={()=>onLogin(email,password)}>Login</button>
    </div>
  );
}

export default App;
