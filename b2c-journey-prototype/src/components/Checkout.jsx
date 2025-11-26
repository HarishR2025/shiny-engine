import React, { useState } from 'react';

const Checkout = ({ item, onNext, onBack }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onNext();
  };

  return (
    <div className="checkout-container">
      <button className="back-btn" onClick={onBack}>← Back to Details</button>

      <div className="checkout-layout">
          {/* Order Stub */}
          <div className="order-summary-stub">
            <h3>Order Summary</h3>
            <div className="stub-row">
                <span>Product</span>
                <span>{item.brand} {item.title}</span>
            </div>
            <div className="stub-row">
                <span>Price</span>
                <span>{item.price}</span>
            </div>
             <div className="stub-row">
                <span>Shipping</span>
                <span>$0.00</span>
            </div>
            <hr />
            <div className="stub-row total">
                <span>Total</span>
                <span>{item.price}</span>
            </div>
          </div>

          {/* Checkout Form */}
          <div className="checkout-form-section">
            <h2>Checkout Details</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                <label>Full Name</label>
                <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                />
                </div>
                <div className="form-group">
                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                />
                </div>
                <div className="form-group">
                <label>Shipping Address</label>
                <input
                    type="text"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="123 Main St, City, Country"
                />
                </div>
                <button type="submit" className="checkout-btn">Proceed to Payment</button>
            </form>
          </div>
      </div>
    </div>
  );
};

export default Checkout;
