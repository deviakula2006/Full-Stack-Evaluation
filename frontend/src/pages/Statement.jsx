import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, FileText, Download } from 'lucide-react';

const Statement = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStatement = async () => {
      try {
        const res = await api.get('/account/statement');
        setTransactions(res.data.transactions);
      } catch (err) {
        setError('Failed to load transaction history');
      } finally {
        setLoading(false);
      }
    };
    fetchStatement();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
          <ArrowLeft size={20} /> Back
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <FileText size={24} color="var(--primary)" />
          <h1 style={{ fontSize: '1.5rem' }}>Account Statement</h1>
        </div>
        <button className="btn btn-secondary" style={{ padding: '0.5rem' }} title="Download PDF">
          <Download size={20} />
        </button>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="glass-card" style={{ overflowX: 'auto' }}>
        {transactions.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <p>No transactions found yet.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>From</th>
                <th>To</th>
                <th>Balance After</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontSize: '0.875rem' }}>{formatDate(t.created_at)}</td>
                  <td>
                    <span className={`type-${t.transaction_type}`}>
                      {t.transaction_type.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ fontWeight: '700' }}>₹{parseFloat(t.amount).toLocaleString()}</td>
                  <td>{t.sender?.name || 'Unknown'}</td>
                  <td>{t.receiver?.name || 'Unknown'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    ₹{parseFloat(t.balance_after).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Statement;
