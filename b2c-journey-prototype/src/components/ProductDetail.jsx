import React from 'react';

const ProductDetail = ({ item, onBack }) => {
  if (!item) return <div>No item selected</div>;

  return (
    <div className="detail-view">
      <button className="back-btn" onClick={onBack}>← Back to Results</button>

      <div className="detail-content-container">
        <div className="detail-header">
            <h2>{item.brand} {item.title}</h2>
            <span className="deal-price-large">{item.price}</span>
        </div>

        <img src={item.image} alt={item.title} className="detail-image-large" />

        <div className="detail-section">
            <h3>Description</h3>
            <p>{item.description}</p>
        </div>

        <div className="detail-section">
            <h3>Details</h3>
            <p>{item.details}</p>
        </div>

        {item.source && (
            <div className="detail-source-link">
                Available at: <a href={item.link} target="_blank" rel="noopener noreferrer">{item.source}</a>
            </div>
        )}

        <div className="top-deal-badge">
            <strong>Top Deal!</strong> This matches your preferences perfectly.
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
