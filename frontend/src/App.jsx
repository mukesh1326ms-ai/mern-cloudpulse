import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/pulses';

export default function App() {
  const [pulses, setPulses] = useState([]);
  const [serviceName, setServiceName] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [status, setStatus] = useState('Healthy');
  const [latencyMs, setLatencyMs] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPulses = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URL);
      setPulses(res.data);
      setError('');
    } catch (err) {
      setError('Failed to connect to backend API. Ensure port 5000 is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPulses();
  }, []);

  const handleAddPulse = async (e) => {
    e.preventDefault();
    if (!serviceName.trim() || !endpoint.trim()) return;

    try {
      const res = await axios.post(API_URL, {
        serviceName,
        endpoint,
        status,
        latencyMs: Math.max(0, Number(latencyMs) || 0),
      });
      setPulses([res.data, ...pulses]);
      setServiceName('');
      setEndpoint('');
      setStatus('Healthy');
      setLatencyMs('');
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating pulse');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await axios.put(`${API_URL}/${id}`, { status: newStatus });
      setPulses(pulses.map((p) => (p._id === id ? res.data : p)));
    } catch (err) {
      setError('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setPulses(pulses.filter((p) => p._id !== id));
    } catch (err) {
      setError('Failed to delete pulse');
    }
  };

  const statusBadgeColor = (s) => {
    if (s === 'Healthy') return '#16a34a';
    if (s === 'Degraded') return '#d97706';
    return '#dc2626';
  };

  const totalServices = pulses.length;
  const healthyCount = pulses.filter((p) => p.status === 'Healthy').length;
  const degradedCount = pulses.filter((p) => p.status === 'Degraded').length;
  const downCount = pulses.filter((p) => p.status === 'Down').length;
  const avgLatency =
    totalServices > 0
      ? Math.round(pulses.reduce((sum, p) => sum + (Number(p.latencyMs) || 0), 0) / totalServices)
      : 0;

  const filteredPulses = pulses.filter((p) => {
    const matchesStatus = filterStatus === 'All' || p.status === filterStatus;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      p.serviceName.toLowerCase().includes(query) ||
      p.endpoint.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '960px', margin: '32px auto', padding: '0 20px 40px', color: '#e2e8f0', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '16px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.8rem', color: '#38bdf8' }}>CloudPulse Monitor</h1>
          <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>Real-time Service Health & Latency Tracker</p>
        </div>
        <button onClick={fetchPulses} style={{ padding: '8px 14px', backgroundColor: '#1e293b', color: '#38bdf8', border: '1px solid #38bdf8', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
          Refresh
        </button>
      </header>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: '#1e293b', padding: '14px 16px', borderRadius: '8px', borderTop: '3px solid #38bdf8' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Total Services</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '700', marginTop: '4px' }}>{totalServices}</div>
        </div>
        <div style={{ backgroundColor: '#1e293b', padding: '14px 16px', borderRadius: '8px', borderTop: '3px solid #16a34a' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Healthy</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '700', color: '#4ade80', marginTop: '4px' }}>{healthyCount}</div>
        </div>
        <div style={{ backgroundColor: '#1e293b', padding: '14px 16px', borderRadius: '8px', borderTop: '3px solid #d97706' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Degraded</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '700', color: '#fbbf24', marginTop: '4px' }}>{degradedCount}</div>
        </div>
        <div style={{ backgroundColor: '#1e293b', padding: '14px 16px', borderRadius: '8px', borderTop: '3px solid #dc2626' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Down</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '700', color: '#f87171', marginTop: '4px' }}>{downCount}</div>
        </div>
        <div style={{ backgroundColor: '#1e293b', padding: '14px 16px', borderRadius: '8px', borderTop: '3px solid #a855f7' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Avg Latency</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '700', color: '#c084fc', marginTop: '4px' }}>{avgLatency} ms</div>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: '#7f1d1d', color: '#fecaca', padding: '12px', borderRadius: '6px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {/* Add Service Form */}
      <form onSubmit={handleAddPulse} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
        <input
          type="text"
          placeholder="Service Name (e.g. Auth API)"
          value={serviceName}
          onChange={(e) => setServiceName(e.target.value)}
          required
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#f8fafc' }}
        />
        <input
          type="text"
          placeholder="Region / Endpoint (e.g. ap-south-1)"
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
          required
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#f8fafc' }}
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#f8fafc' }}
        >
          <option value="Healthy">Healthy</option>
          <option value="Degraded">Degraded</option>
          <option value="Down">Down</option>
        </select>
        <input
          type="number"
          min="0"
          placeholder="Latency (ms)"
          value={latencyMs}
          onChange={(e) => setLatencyMs(e.target.value)}
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#f8fafc' }}
        />
        <button type="submit" style={{ padding: '10px 16px', backgroundColor: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>
          + Add Service
        </button>
      </form>

      {/* Filter & Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['All', 'Healthy', 'Degraded', 'Down'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterStatus(tab)}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: filterStatus === tab ? '1px solid #38bdf8' : '1px solid #334155',
                backgroundColor: filterStatus === tab ? '#0284c7' : '#1e293b',
                color: '#f8fafc',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: '600',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Search service or region..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #475569', backgroundColor: '#1e293b', color: '#f8fafc', minWidth: '220px' }}
        />
      </div>

      {/* Service List */}
      {loading ? (
        <p style={{ color: '#94a3b8' }}>Loading pulses from MongoDB Atlas...</p>
      ) : filteredPulses.length === 0 ? (
        <p style={{ color: '#94a3b8' }}>No matching services found.</p>
      ) : (
        <div style={{ display: 'grid', gap: '12px' }}>
          {filteredPulses.map((pulse) => (
            <div key={pulse._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', borderLeft: `5px solid ${statusBadgeColor(pulse.status)}` }}>
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem' }}>{pulse.serviceName}</h3>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                  Endpoint: <strong>{pulse.endpoint}</strong> • Latency: <strong>{pulse.latencyMs} ms</strong>
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <select
                  value={pulse.status}
                  onChange={(e) => handleStatusChange(pulse._id, e.target.value)}
                  style={{ padding: '6px 10px', borderRadius: '6px', backgroundColor: statusBadgeColor(pulse.status), color: '#fff', border: 'none', fontWeight: '600', cursor: 'pointer' }}
                >
                  <option value="Healthy">Healthy</option>
                  <option value="Degraded">Degraded</option>
                  <option value="Down">Down</option>
                </select>
                <button onClick={() => handleDelete(pulse._id)} style={{ padding: '6px 10px', backgroundColor: '#334155', color: '#f87171', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}