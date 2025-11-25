import React from 'react';

const ResultCards = ({ data }) => {
  return (
    <div className="results-grid">
      {data.map((item) => (
        <div key={item.id} className="deal-card">
          <img src={item.image} alt={item.title} className="deal-image" />
          <h3 className="deal-title">{item.brand} - {item.title}</h3>
          <p className="deal-price">{item.price}</p>
          <p style={{ fontSize: '0.9em', color: '#555' }}>{item.description}</p>
        </div>
      ))}
    </div>
  );
};

export default ResultCards;
