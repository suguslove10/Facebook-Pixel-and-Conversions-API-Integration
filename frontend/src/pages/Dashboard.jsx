import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [pixels, setPixels] = useState([]);
  const [selectedPixel, setSelectedPixel] = useState('');
  const [events, setEvents] = useState([]);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [crmMessage, setCrmMessage] = useState(null);

  const fetchUserData = async () => {
    try {
      const res = await axios.get('/api/user', { withCredentials: true });
      setUser(res.data);
      if (res.data.selectedPixelId) {
        setSelectedPixel(res.data.selectedPixelId);
      }
    } catch (err) {
      setError('Could not fetch user data');
    }
  };

  const fetchPixels = async () => {
    try {
      const res = await axios.get('/api/user/pixels', { withCredentials: true });
      setPixels(res.data);
    } catch (err) {
      setError('Could not fetch Facebook Pixels');
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await axios.get('/api/track-event/events', { withCredentials: true });
      setEvents(res.data);
    } catch (err) {
      setError('Could not fetch tracked events');
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchPixels();
    fetchEvents();
  }, []);

  const handleSavePixel = async () => {
    try {
      const res = await axios.post(
        '/api/user/savePixel',
        { pixelId: selectedPixel },
        { withCredentials: true }
      );
      setMessage(res.data.msg);
      // Refresh user data to show the newly selected pixel
      fetchUserData();
    } catch (err) {
      setError('Failed to save pixel ID');
    }
  };

  const handleSendToCrm = async (event) => {
    try {
      // For demonstration, using dummy name and contact. In a real app, you'd have forms for this.
      const leadData = {
        name: user.displayName || 'N/A',
        contact: user.email || 'N/A',
        source: event.leadSource || 'N/A',
        event_name: event.eventName,
      };

      const res = await axios.post('/api/track-event/send-to-crm', leadData, { withCredentials: true });
      setCrmMessage(res.data.msg);
      setTimeout(() => setCrmMessage(null), 3000); // Clear message after 3 seconds
    } catch (err) {
      console.error('Error sending to CRM:', err);
      setCrmMessage('Failed to send to CRM');
      setTimeout(() => setCrmMessage(null), 3000); // Clear message after 3 seconds
    }
  };

  if (error) {
    return <h1>{error}</h1>;
  }

  if (!user) {
    return <h1>Loading...</h1>;
  }

  return (
    <div>
      <h1>Dashboard</h1>
      <p>Welcome, {user.displayName}</p>
      {user.selectedPixelId && (
        <p>Currently selected Pixel ID: <strong>{user.selectedPixelId}</strong></p>
      )}

      <h2>Manage Facebook Pixels</h2>
      {pixels.length > 0 ? (
        <div>
          <label htmlFor="pixel-select">Select a Pixel ID:</label>
          <select
            id="pixel-select"
            value={selectedPixel}
            onChange={(e) => setSelectedPixel(e.target.value)}
          >
            <option value="">-- Select --</option>
            {pixels.map((pixel) => (
              <option key={pixel.id} value={pixel.id}>
                {pixel.name} ({pixel.id})
              </option>
            ))}
          </select>
          <button onClick={handleSavePixel} disabled={!selectedPixel}>
            Save Selected Pixel
          </button>
          {message && <p style={{ color: 'green' }}>{message}</p>}
        </div>
      ) : (
        <p>No Facebook Pixels found for your account.</p>
      )}

      <h2>Tracked Events</h2>
      {crmMessage && <p style={{ color: 'blue' }}>{crmMessage}</p>}
      {events.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>Event Name</th>
              <th>Time</th>
              <th>Source URL</th>
              <th>Lead Source</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.eventId}>
                <td>{event.eventName}</td>
                <td>{new Date(event.eventTime).toLocaleString()}</td>
                <td><a href={event.eventSourceUrl} target="_blank" rel="noopener noreferrer">{event.eventSourceUrl}</a></td>
                <td>{event.leadSource || 'N/A'}</td>
                <td>
                  <button onClick={() => handleSendToCrm(event)}>
                    Send to CRM
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No events tracked yet.</p>
      )}
    </div>
  );
};

export default Dashboard;