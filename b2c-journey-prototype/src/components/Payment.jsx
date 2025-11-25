import React, { useState } from 'react';

const Payment = ({ item, onNext }) => {
  const [processing, setProcessing] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    // Simulate API call
    setTimeout(() => {
      setProcessing(false);
      onNext();
    }, 2000);
  };

  return (
    <div className="checkout-form">
      <h2>Payment Gateway</h2>
      <div style={{ marginBottom: '20px', textAlign: 'center' }}>
         <p>Amount to Pay</p>
         <h1 className="deal-price">{item.price}</h1>
      </div>

      <div className="form-group">
        <label>Card Number</label>
        <input type="text" placeholder="0000 0000 0000 0000" />
      </div>
      <div style={{ display: 'flex', gap: '20px' }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label>Expiry Date</label>
          <input type="text" placeholder="MM/YY" />
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label>CVV</label>
          <input type="text" placeholder="123" />
        </div>
      </div>

      <button onClick={handlePay} className="checkout-btn" disabled={processing}>
        {processing ? 'Processing...' : `Pay ${item.price}`}
      </button>
    </div>
  );
};

export default Payment;
