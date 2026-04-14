import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, AlertTriangle, CheckCircle } from 'lucide-react';

const EC2_IP = "54.198.111.69"; // <--- Put your EC2 IP here!

function App() {
  const [data, setData] = useState([]);
  const [status, setStatus] = useState("Monitoring...");

  const fetchMetrics = async () => {
    try {
      // Query Prometheus for total requests grouped by version and status
      const response = await axios.get(`http://${EC2_IP}:9090/api/v1/query`, {
        params: { query: 'http_requests_total' }
      });

      const results = response.data.data.result;
      const formattedData = [
        { name: 'Version 1', success: 0, error: 0 },
        { name: 'Version 2', success: 0, error: 0 }
      ];

      results.forEach(res => {
        const version = res.metric.version;
        const statusCode = res.metric.status;
        const value = parseInt(res.value[1]);

        if (version === 'v1') {
          if (statusCode === '200') formattedData[0].success = value;
          if (statusCode === '500') formattedData[0].error = value;
        } else if (version === 'v2') {
          if (statusCode === '200') formattedData[1].success = value;
          if (statusCode === '500') formattedData[1].error = value;
        }
      });

      setData(formattedData);
      
      // Update status based on v2 errors
      const v2Errors = formattedData[1].error;
      setStatus(v2Errors > 0 ? "🚨 Canary Instability Detected!" : "✅ Deployment Healthy");
      
    } catch (err) {
      console.error("Error fetching metrics:", err);
    }
  };

  useEffect(() => {
    const interval = setInterval(fetchMetrics, 3000); // Update every 3 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: '40px', backgroundColor: '#f4f7f6', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <header style={{ marginBottom: '30px' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Activity color="#2563eb" /> Canary Deployment Dashboard
        </h1>
        <p style={{ color: status.includes('🚨') ? '#dc2626' : '#059669', fontWeight: 'bold' }}>{status}</p>
      </header>

      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <h3>Real-Time Traffic Split (v1 vs v2)</h3>
        <div style={{ width: '100%', height: 400 }}>
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="success" fill="#10b981" name="Successful Requests (200)" />
              <Bar dataKey="error" fill="#ef4444" name="Failed Requests (500)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default App;