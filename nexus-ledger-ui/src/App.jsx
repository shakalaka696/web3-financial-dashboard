import React from 'react';
import { useWeb3 } from './context/Web3Context';
import { Wallet, LogOut, ArrowRightLeft } from 'lucide-react';
import Dashboard from './components/Dashboard';

function App() {
  const { account, token, connectWallet, logout, loading } = useWeb3();

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif' }}>
      <h1>Nexus Ledger</h1>
      
      {!token ? (
        <button 
          onClick={connectWallet} 
          disabled={loading}
          style={{ padding: '10px 20px', cursor: 'pointer' }}
        >
          {loading ? 'Connecting...' : 'Connect MetaMask'}
        </button>
      ) : (
        <div>
          <div style={{ background: '#f4f4f4', padding: '20px', borderRadius: '8px' }}>
            <p><strong>Status:</strong> Connected ✅</p>
            <p><strong>Wallet:</strong> {account}</p>
            <button onClick={logout} style={{ color: 'red', cursor: 'pointer' }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
          
         <Dashboard />
        </div>
      )}
    </div>
  );
}

export default App;