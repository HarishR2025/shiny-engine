import React from 'react';

const Confirmation = ({ item }) => {
  return (
    <div style={{ textAlign: 'center', padding: '50px', backgroundColor: 'white', borderRadius: '8px' }}>
      <div style={{ color: '#28a745', fontSize: '60px', marginBottom: '20px' }}>✓</div>
      <h1>Order Confirmed!</h1>
      <p style={{ fontSize: '18px', margin: '20px 0' }}>
        Thank you for your purchase of <strong>{item.brand} {item.title}</strong>.
      </p>
      <p>A confirmation email has been sent to your email address.</p>
      <div style={{ marginTop: '30px' }}>
        <button
            className="checkout-btn"
            style={{ width: 'auto', padding: '10px 30px' }}
            onClick={() => window.location.reload()}
        >
            Start New Search
        </button>
      </div>
    </div>
  );
};

export default Confirmation;
