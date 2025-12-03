import React, { useState } from 'react';
import { account } from './appwrite';
import { ID } from 'appwrite';

function Signup({ onSignupSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('student'); // Default is student
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Create the Account
      // ID.unique() automatically generates a user ID
      await account.create(ID.unique(), email, password, name);

      // 2. Log them in immediately
      await account.createEmailPasswordSession(email, password);

      // 3. Save their "Role" (Teacher or Student) in their preferences
      // This is how we remember who they are!
      await account.updatePrefs({ role: role });

      alert("Account created successfully!");
      onSignupSuccess(); // Tell App.jsx to switch screens

    } catch (error) {
      alert("Error: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '30px', background: 'white', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
      <h2 style={{ textAlign: 'center' }}>Create Account</h2>
      
      <form onSubmit={handleSignup}>
        <label>Full Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />

        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength="8" />

        <label>I am a:</label>
        <select value={role} onChange={(e) => setRole(e.target.value)} style={{ marginBottom: '20px' }}>
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? "Creating Account..." : "Sign Up"}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px' }}>
        Already have an account? <span style={{ color: 'blue', cursor: 'pointer' }} onClick={() => alert("We will build Login next!")}>Login here</span>
      </p>
    </div>
  );
}

export default Signup;