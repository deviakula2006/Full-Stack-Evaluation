import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Send, CheckCircle, Search, User, X } from 'lucide-react';

const SendMoney = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [receiver, setReceiver] = useState(null); // Selected user object { id, name, email }
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get('/account/users');
        setUsers(res.data.users);
        setFilteredUsers(res.data.users);
      } catch (err) {
        setError('Failed to load users');
      } finally {
        setFetching(false);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    setFilteredUsers(
      users.filter(u => 
        u.name.toLowerCase().includes(term.toLowerCase()) || 
        u.email.toLowerCase().includes(term.toLowerCase())
      )
    );
    setIsOpen(true);
  };

  const selectUser = (user) => {
    setReceiver(user);
    setSearchTerm('');
    setIsOpen(false);
    setError('');
  };

  const clearSelection = () => {
    setReceiver(null);
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (!receiver) {
      setError('Please select a receiver');
      return;
    }
    setLoading(true);
    setSuccess('');
    setError('');

    try {
      const res = await api.post('/account/transfer', { receiverId: receiver.id, amount: parseFloat(amount) });
      setSuccess(res.data.message);
      setAmount('');
      setReceiver(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '600px' }}>
      <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginBottom: '2rem', padding: '0.5rem 1rem' }}>
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      <div className="glass-card" style={{ padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', width: '3.5rem', height: '3.5rem', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <Send color="var(--primary)" size={28} />
          </div>
          <h1>Send Money</h1>
          <p style={{ color: 'var(--text-muted)' }}>Transfer funds to other users</p>
        </div>

        {success && (
          <div className="glass-card" style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--success)', padding: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>
            <CheckCircle color="var(--success)" size={40} style={{ marginBottom: '0.5rem' }} />
            <p style={{ color: 'var(--success)', fontWeight: '600' }}>{success}</p>
          </div>
        )}

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleTransfer}>
          <div className="input-group" style={{ position: 'relative' }} ref={dropdownRef}>
            <label>Select Receiver</label>
            
            {!receiver ? (
              <>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    onFocus={() => setIsOpen(true)}
                    autoComplete="off"
                    style={{ paddingLeft: '2.5rem' }}
                  />
                  <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
                
                {isOpen && filteredUsers.length > 0 && (
                  <div className="glass-card" style={{ position: 'absolute', width: '100%', top: '100%', left: 0, zIndex: 10, marginTop: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
                    {filteredUsers.map(u => (
                      <div 
                        key={u.id} 
                        onClick={() => selectUser(u)}
                        style={{ padding: '0.75rem 1rem', cursor: 'pointer', borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}
                        onMouseEnter={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.05)'}
                        onMouseLeave={(e) => e.target.style.background = 'transparent'}
                      >
                        <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{u.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      </div>
                    ))}
                  </div>
                )}
                {isOpen && filteredUsers.length === 0 && searchTerm && (
                  <div className="glass-card" style={{ position: 'absolute', width: '100%', top: '100%', left: 0, zIndex: 10, marginTop: '0.5rem', padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No users found
                  </div>
                )}
              </>
            ) : (
              <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'rgba(99, 102, 241, 0.1)', borderColor: 'var(--primary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ background: 'var(--primary)', padding: '0.4rem', borderRadius: '50%' }}>
                    <User size={16} color="white" />
                  </div>
                  <div>
                    <div style={{ fontWeight: '700' }}>{receiver.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{receiver.email}</div>
                  </div>
                </div>
                <button type="button" onClick={clearSelection} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>
            )}
          </div>

          <div className="input-group">
            <label>Amount (₹)</label>
            <input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)} 
              placeholder="0.00" 
              min="1" 
              required 
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading || !receiver || !amount}>
            {loading ? <div className="loading-spinner" style={{ width: '1.25rem', height: '1.25rem' }}></div> : 'Confirm Transfer'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SendMoney;

