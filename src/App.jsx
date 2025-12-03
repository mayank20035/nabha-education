import React, { useState, useEffect } from 'react';
import TeacherForm from './TeacherForm';
import StudentView from './StudentView';
import Signup from './Signup'; // Import this
import Login from './Login';
import { account } from './appwrite'; // Import account to check login status

function App() {
  const [user, setUser] = useState(null); // Stores the logged-in user
  const [currentView, setCurrentView] = useState('home'); // home, signup, login
  const [loading, setLoading] = useState(true);

  // Check if user is ALREADY logged in when page loads
  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const userData = await account.get();
      // Also get their preferences (role)
      setUser(userData);
      
      // If they are logged in, send them to the right page automatically
      if (userData.prefs.role === 'teacher') {
        setCurrentView('teacher');
      } else {
        setCurrentView('student');
      }
    } catch (error) {
      setUser(null);
      setCurrentView('home');
    }
    setLoading(false);
  };

  const logout = async () => {
    await account.deleteSession('current');
    setUser(null);
    setCurrentView('home');
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</div>;

  return (
    <div className="app-wrapper">
      
      {/* HEADER */}
      <nav style={{ background: '#1e293b', padding: '1rem 2rem', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '24px' }}>🏫</span>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Nabha Rural Education</h2>
        </div>
        
        {/* If user is logged in, show Logout. If not, show nothing. */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <span>Hello, {user.name}</span>
            <button className="btn btn-outline" onClick={logout}>Logout</button>
          </div>
        )}
      </nav>

      <div className="container">
        
        {/* SCENARIO 1: NOT LOGGED IN (Home) */}
        {!user && currentView === 'home' && (
           <div style={{ textAlign: 'center', marginTop: '60px' }}>
             <h1>Welcome to Nabha Education</h1>
             <p style={{ marginBottom: '40px', color: '#666' }}>Please Login or Sign Up to continue.</p>
             
             <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
               <button className="btn btn-primary" onClick={() => setCurrentView('login')}>
                 Login
               </button>
               <button className="btn btn-outline" style={{ borderColor: '#2563eb', color: '#2563eb' }} onClick={() => setCurrentView('signup')}>
                 Create Account
               </button>
             </div>
           </div>
        )}

        {/* SCENARIO 1.5: LOGIN SCREEN */}
        {!user && currentView === 'login' && (
          <Login onLoginSuccess={checkUser} />
        )}
        {/* SCENARIO 2: SIGNING UP */}
        {!user && currentView === 'signup' && (
          <Signup onSignupSuccess={checkUser} />
        )}

        {/* SCENARIO 3: LOGGED IN (Teacher) */}
        {user && currentView === 'teacher' && <TeacherForm />}

        {/* SCENARIO 4: LOGGED IN (Student) */}
        {user && currentView === 'student' && <StudentView />}

      </div>
    </div>
  );
}

export default App;