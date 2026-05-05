import React, { createContext, useState, useContext, useEffect } from 'react';
import { ethers } from 'ethers';
import axios from 'axios';

const Web3Context = createContext();

// Use Vite's env variable style
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) return alert("Please install MetaMask!");
    setLoading(true);

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      // 1. Get Nonce
      const { data } = await axios.get(`${API_URL}/auth/nonce/${address}`);
      
      // 2. Sign Message
      const signature = await signer.signMessage(data.message);

      // 3. Verify & Get Token
      const verifyRes = await axios.post(`${API_URL}/auth/verify`, {
        address,
        signature
      });

      const jwtToken = verifyRes.data.token;
      localStorage.setItem('token', jwtToken);
      setToken(jwtToken);
      setAccount(address);
      return true;
    } catch (error) {
      console.error("Connection failed", error);
      alert("Failed to connect wallet.");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setAccount(null);
  };

  return (
    <Web3Context.Provider value={{ account, token, loading, connectWallet, logout }}>
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => useContext(Web3Context);