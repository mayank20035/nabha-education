import React, { useState } from 'react';
import { account } from './appwrite';

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Create a session (This is how we log in)
      await account.createEmailPasswordSession(email, password);
      
      alert("Welcome back!");
      onLoginSuccess(); // Tell App.jsx to refresh the user state

    } catch (error) {
      alert("Login Failed: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="shadow-box" style={{ maxWidth: '400px', margin: '50px auto' }}>
      <h2 style={{ textAlign: 'center' }}>Member Login</h2>
      
      <form onSubmit={handleLogin}>
        <label>Email</label>
        <input 
          type="email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          required 
        />

        <label>Password</label>
        <input 
          type="password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required 
        />

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? "Checking..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default Login;