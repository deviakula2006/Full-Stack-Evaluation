import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Wallet, Send, FileText, LogOut, User } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const res = await api.get('/account/balance');
        setBalance(res.data.balance);
      } catch (err) {
        console.error('Failed to fetch balance');
      } finally {
        setLoading(false);
      }
    };
    fetchBalance();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '0.5rem' }}>
            <Wallet color="white" size={24} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>FinTrack</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ textAlign: 'right', display: 'none', md: 'block' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{user?.name}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem' }}>
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <div className="glass-card stat-card" style={{ marginBottom: '2rem' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>Current Balance</p>
        <div className="stat-value">₹{parseFloat(balance).toLocaleString()}</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        <Link to="/send-money" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ padding: '2rem', transition: 'transform 0.2s', cursor: 'pointer' }}>
            <div style={{ background: 'rgba(99, 102, 241, 0.1)', width: '3.5rem', height: '3.5rem', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <Send color="var(--primary)" size={28} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Send Money</h3>
            <p style={{ color: 'var(--text-muted)' }}>Transfer funds instantly to any registered user.</p>
          </div>
        </Link>

        <Link to="/statement" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ padding: '2rem', transition: 'transform 0.2s', cursor: 'pointer' }}>
            <div style={{ background: 'rgba(34, 197, 94, 0.1)', width: '3.5rem', height: '3.5rem', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <FileText color="var(--success)" size={28} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Account Statement</h3>
            <p style={{ color: 'var(--text-muted)' }}>View your complete transaction history and details.</p>
          </div>
        </Link>
      </div>

      <div className="glass-card" style={{ marginTop: '2.5rem', padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <User color="var(--text-muted)" size={20} />
          <h4 style={{ fontWeight: '600' }}>Account Information</h4>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Name</span>
            <span>{user?.name}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Email</span>
            <span>{user?.email}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Account ID</span>
            <span style={{ fontSize: '0.875rem' }}>{user?.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
