
import React from 'react';

const Home = () => {
  const handleLogin = () => {
    window.location.href = 'http://localhost:5000/api/auth/facebook';
  };

  return (
    <div>
      <h1>Home Page</h1>
      <button onClick={handleLogin}>Login with Facebook</button>
    </div>
  );
};

export default Home;
