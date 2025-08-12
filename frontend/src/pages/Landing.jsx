import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Landing = () => {
  const [pixelId, setPixelId] = useState('');
  const [utmParams, setUtmParams] = useState({});

  useEffect(() => {
    // Extract UTM parameters from URL
    const urlParams = new URLSearchParams(window.location.search);
    const utmData = {
      utm_source: urlParams.get('utm_source'),
      utm_medium: urlParams.get('utm_medium'),
      utm_campaign: urlParams.get('utm_campaign'),
      utm_term: urlParams.get('utm_term'),
      utm_content: urlParams.get('utm_content')
    };
    setUtmParams(utmData);

    // Get referrer for lead source tracking
    if (document.referrer) {
      utmData.utm_source = utmData.utm_source || document.referrer;
    }

    // Try to get pixel ID from localStorage or user session
    const storedPixelId = localStorage.getItem('selectedPixelId');
    if (storedPixelId) {
      setPixelId(storedPixelId);
      injectMetaPixel(storedPixelId);
    }
  }, []);

  const injectMetaPixel = (id) => {
    if (!id || document.getElementById('fb-pixel')) return;

    // Create Meta Pixel script
    const script = document.createElement('script');
    script.id = 'fb-pixel';
    script.innerHTML = `
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${id}');
      fbq('track', 'PageView');
    `;
    document.head.appendChild(script);

    // Track PageView event
    trackEvent('PageView');
  };

  const trackEvent = async (eventName, customData = {}) => {
    if (!pixelId) {
      console.log('No pixel ID available for tracking');
      return;
    }

    try {
      const eventData = {
        event_name: eventName,
        event_time: new Date().toISOString(),
        event_source_url: window.location.href,
        pixel_id: pixelId,
        user_data: {
          client_ip_address: '', // Would be set by backend
          client_user_agent: navigator.userAgent,
          fbc: getFbCookie('_fbc'),
          fbp: getFbCookie('_fbp')
        },
        ...utmParams,
        ...customData
      };

      // Send to backend
      await axios.post('/api/track-event', eventData);

      // Also track with Facebook Pixel (browser tracking)
      if (window.fbq) {
        window.fbq('track', eventName, customData);
      }

      console.log(`Event tracked: ${eventName}`, eventData);
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  };

  const getFbCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return '';
  };

  const handleLeadClick = () => {
    trackEvent('Lead', {
      content_name: 'Lead Button Click',
      content_category: 'engagement'
    });
  };

  const handlePurchaseClick = () => {
    trackEvent('Purchase', {
      value: 99.99,
      currency: 'USD',
      content_name: 'Sample Product',
      content_category: 'ecommerce'
    });
  };

  const handleContactClick = () => {
    trackEvent('Contact', {
      content_name: 'Contact Form',
      content_category: 'engagement'
    });
  };

  const handleViewContent = () => {
    trackEvent('ViewContent', {
      content_name: 'Landing Page Content',
      content_category: 'engagement'
    });
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Sample Landing Page</h1>
      <p>This page demonstrates Meta Pixel tracking and event capture.</p>
      
      {pixelId ? (
        <div style={{ background: '#e8f5e8', padding: '10px', borderRadius: '5px', marginBottom: '20px' }}>
          <strong>Meta Pixel Active:</strong> {pixelId}
        </div>
      ) : (
        <div style={{ background: '#fff3cd', padding: '10px', borderRadius: '5px', marginBottom: '20px' }}>
          <strong>No Pixel ID:</strong> Please select a pixel ID in the Dashboard first.
        </div>
      )}

      <div style={{ marginBottom: '20px' }}>
        <h3>UTM Parameters Detected:</h3>
        <pre style={{ background: '#f8f9fa', padding: '10px', borderRadius: '5px' }}>
          {JSON.stringify(utmParams, null, 2)}
        </pre>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        <button 
          onClick={handleLeadClick}
          style={{ 
            padding: '15px', 
            fontSize: '16px', 
            backgroundColor: '#007bff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Generate Lead
        </button>

        <button 
          onClick={handlePurchaseClick}
          style={{ 
            padding: '15px', 
            fontSize: '16px', 
            backgroundColor: '#28a745', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Make Purchase
        </button>

        <button 
          onClick={handleContactClick}
          style={{ 
            padding: '15px', 
            fontSize: '16px', 
            backgroundColor: '#ffc107', 
            color: 'black', 
            border: 'none', 
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Contact Us
        </button>

        <button 
          onClick={handleViewContent}
          style={{ 
            padding: '15px', 
            fontSize: '16px', 
            backgroundColor: '#6c757d', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          View Content
        </button>
      </div>

      <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
        <h3>How to Test:</h3>
        <ol>
          <li>Go to Dashboard and select a Facebook Pixel ID</li>
          <li>Add UTM parameters to this URL (e.g., ?utm_source=google&utm_medium=cpc)</li>
          <li>Click the buttons above to trigger events</li>
          <li>Check Facebook Events Manager to see the events</li>
        </ol>
      </div>
    </div>
  );
};

export default Landing;
