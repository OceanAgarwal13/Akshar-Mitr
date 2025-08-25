import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // 👈 Import this
import { useAppContext } from '../context/AppContext';
import Navbar from '../components/Navbar';
export default function Login() {
  const { dispatch } = useAppContext();
  const navigate = useNavigate(); 
  const [email, setEmail] = useState('');
  const [childName, setChildName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [age, setage] = useState('');

  const handleLogin = () => {
    if (!email || !childName || !password||age) {
      setError('Please fill in all fields');
      return;
    }

    // Set context
    dispatch({ type: 'SET_EMAIL', payload: email });
    dispatch({ type: 'SET_CHILD_NAME', payload: childName });

    // Navigate to home
    navigate('/'); 
  };

  return (
    <div
      className="relative min-h-screen bg-cover bg-center flex items-center justify-center"
    >
      <Navbar/>
      <div className="absolute inset-0 bg-gray-200 z-0"></div>

      <div className="relative z-20 p-8 bg-white/80  border border-black rounded-xl shadow-xl w-full max-w-sm mx-4">
        <h1 className="text-3xl font-bold text-center text-blue-800 mb-6">
          Login to Akshar Mitr
        </h1>

        {error && <p className="text-red-600 text-sm mb-4 text-center">{error}</p>}

        <input
          type="email"
          placeholder="Parent/Teacher Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="block mb-4 border border-gray-300 rounded-lg p-3 w-full"
        />

        <input
          type="text"
          placeholder="Child's Name"
          value={childName}
          onChange={(e) => setChildName(e.target.value)}
          className="block mb-4 border border-gray-300 rounded-lg p-3 w-full"
        />
         <input
          type="number"
          placeholder="Age"
          value={age}
          onChange={(e) => setage(e.target.value)}
          className="block mb-6 border border-gray-300 rounded-lg p-3 w-full"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="block mb-6 border border-gray-300 rounded-lg p-3 w-full"
        />
       
        <button
          onClick={handleLogin}
          className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
        >
          Login
        </button>
      </div>
    </div>
  );
}
