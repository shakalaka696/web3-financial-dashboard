import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useWeb3 } from '../context/Web3Context';
import { Send, History, Wallet } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

const Dashboard = () => {
  const { account, token } = useWeb3();
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState([]);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [msg, setMsg] = useState('');

  // Config for Axios to include your JWT Token
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const fetchData = async () => {
    try {
      // 1. Fetch History
      const histRes = await axios.get(`${API_URL}/history/${account}`);
      setHistory(histRes.data);

      // 2. Fetch Balance (We need a backend route for this!)
      const balRes = await axios.get(`${API_URL}/balance/${account}`);
      setBalance(balRes.data.balance);
    } catch (err) {
      console.error("Fetch error", err);
    }
  };

  useEffect(() => {
  // Only fetch if we have BOTH the token and the account address
  if (token && account) {
    fetchData();
  }
}, [token, account]);
  const handleTransfer = async (e) => {
    e.preventDefault();
    setMsg('Processing...');
    try {
      await axios.post(`${API_URL}/transfer`, {
        to: recipient,
        amount: Number(amount)
      }, config);
      
      setMsg('Transfer Successful! 🎉');
      setRecipient('');
      setAmount('');
      fetchData(); // Refresh history
      setTimeout(() => setStatus(""), 5000);
    } catch (err) {
      setMsg(err.response?.data?.error || 'Transfer failed');
    }
  };

  return (
    <div style={{ marginTop: '30px', display: 'grid', gap: '20px' }}>
      
      <div style={{ background: '#007bff', color: 'white', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
        <p style={{ margin: 0, opacity: 0.8 }}>Current Balance</p>
        <h2 style={{ margin: '5px 0 0 0', fontSize: '32px' }}>
          ${Number(balance).toLocaleString()}
        </h2>
      </div>
      {/* 1. Transfer Form */}
      <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '12px' }}>
        <h3><Send size={18} /> Send Funds</h3>
        <form onSubmit={handleTransfer}>
          <input 
            placeholder="Recipient Address (0x...)" 
            value={recipient} 
            onChange={(e) => setRecipient(e.target.value)}
            style={{ width: '100%', marginBottom: '10px', padding: '8px' }}
          />
          <input 
            type="number" 
            placeholder="Amount" 
            value={amount} 
            onChange={(e) => setAmount(e.target.value)}
            style={{ width: '100%', marginBottom: '10px', padding: '8px' }}
          />
          <button type="submit" style={{ background: '#007bff', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px' }}>
            Transfer
          </button>
        </form>
        {msg && <p style={{ marginTop: '10px', fontWeight: 'bold' }}>{msg}</p>}
      </div>

     {/* 2. History Table */}
<div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '12px', background: 'white' }}>
  <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 0 }}>
    <History size={18} /> Transaction History
  </h3>
  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
    <thead>
      <tr style={{ borderBottom: '2px solid #eee', color: '#666', fontSize: '14px' }}>
        <th align="left" style={{ paddingBottom: '10px' }}>To</th>
        <th align="right" style={{ paddingBottom: '10px' }}>Amount</th>
      </tr>
    </thead>
    <tbody>
      {history.map((tx, i) => (
        <tr key={i} style={{ borderBottom: '1px solid #f9f9f9' }}>
          <td style={{ fontSize: '13px', padding: '12px 0', fontFamily: 'monospace', color: '#555' }}>
            {/* Shortens the address from 0x922b...25006 to 0x922b...5006 */}
            {tx.toAddress ? `${tx.toAddress.slice(0, 6)}...${tx.toAddress.slice(-4)}` : 'N/A'}
          </td>
          <td align="right" style={{ 
            padding: '12px 0',
            fontWeight: 'bold',
            // Colors: Red for sent (negative), Green for received (positive)
            color: Number(tx.amount) < 0 ? '#dc3545' : '#28a745' 
          }}>
            {/* Formats -100.0000000 to -$100.00 */}
            {Number(tx.amount) < 0 ? '-' : '+'}${Math.abs(Number(tx.amount)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </td>
        </tr>
      ))}
      {history.length === 0 && (
        <tr>
          <td colSpan="2" style={{ textAlign: 'center', padding: '20px', color: '#999' }}>No transactions yet.</td>
        </tr>
      )}
    </tbody>
  </table>
</div>
    </div>
  );
};

export default Dashboard;