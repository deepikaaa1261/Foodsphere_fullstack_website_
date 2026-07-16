import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', price: '', description: '' });

  useEffect(() => {
    fetch('http://localhost:8000/api/food').then(res => res.json()).then(data => setMenu(data)).catch(()=>{});
    fetch('http://localhost:8000/api/orders').then(res => res.json()).then(data => setOrders(data)).catch(()=>{});
  }, []);

  const addToCart = (item) => {
    setCart([...cart, item]);
  };

  const checkout = () => {
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    const orderData = { customerName: "Guest User", totalAmount: total };

    fetch('http://localhost:8000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    })
    .then(res => res.json())
    .then(newOrder => {
      setOrders([...orders, newOrder]);
      setCart([]);
      alert("Order placed successfully!");
    });
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    fetch('http://localhost:8000/api/food', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({...newItem, price: parseFloat(newItem.price)})
    })
    .then(res => res.json())
    .then(data => {
      setMenu([...menu, data]);
      setNewItem({ name: '', price: '', description: '' });
    });
  };

  return (
    <div className="container">
      <header><h1>🍕 FoodSphere</h1></header>

      <div className="main-layout">
        <section className="menu-section">
          <h2>Menu</h2>
          {menu.map(item => (
            <div key={item.id} className="card">
              <h3>{item.name} - ${item.price}</h3>
              <p>{item.description}</p>
              <button onClick={() => addToCart(item)}>Add to Cart</button>
            </div>
          ))}
        </section>

        <section className="side-section">
          <h2>Your Cart ({cart.length} items)</h2>
          {cart.map((item, index) => <p key={index}>{item.name} - ${item.price}</p>)}
          {cart.length > 0 && <button className="checkout-btn" onClick={checkout}>Place Order</button>}

          <hr />

          <h2>Order History & Status</h2>
          {orders.map(order => (
            <div key={order.id} className="order-status">
              <p>Order #{order.id}: <strong>{order.status}</strong> (${order.totalAmount})</p>
            </div>
          ))}
        </section>
      </div>

      <hr />
      <section className="admin-section">
        <h2>Admin Panel (Add Menu Item)</h2>
        <form onSubmit={handleAdminSubmit}>
          <input type="text" placeholder="Item Name" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} required />
          <input type="number" step="0.01" placeholder="Price" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} required />
          <input type="text" placeholder="Description" value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} />
          <button type="submit">Add Item</button>
        </form>
      </section>
    </div>
  );
}

export default App;

