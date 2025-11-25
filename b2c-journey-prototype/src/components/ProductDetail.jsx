import React from 'react';

const ProductDetail = ({ item }) => {
  if (!item) return <div>No item selected</div>;

  return (
    <div className="detail-view">
      <div className="detail-header">
        <h2>{item.brand} {item.title}</h2>
        <span className="deal-price" style={{ fontSize: '1.5em' }}>{item.price}</span>
      </div>
      <img src={item.image} alt={item.title} className="detail-image-large" />
      <h3>Description</h3>
      <p>{item.description}</p>
      <h3 style={{ marginTop: '20px' }}>Details</h3>
      <p>{item.details}</p>
      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#e9ffe9', borderRadius: '4px', border: '1px solid #c3e6cb' }}>
        <strong>Top Deal!</strong> This matches your preferences perfectly.
      </div>
    </div>
  );
};

export default ProductDetail;
