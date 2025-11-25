import React from 'react';

const ResultCards = ({ data }) => {
  // Ensure strict limit of 4
  const displayData = data.slice(0, 4);

  return (
    <div className="results-grid">
      {displayData.map((item) => (
        <div key={item.id} className="deal-card">
          <img src={item.image} alt={item.title} className="deal-image" />
          <div className="deal-content">
            <h3 className="deal-title">{item.brand} - {item.title}</h3>
            <p className="deal-price">{item.price}</p>
            <p className="deal-desc">{item.description}</p>
            {item.source && (
              <div className="deal-source">
                 <span>Source: </span>
                 <a href={item.link} target="_blank" rel="noopener noreferrer">{item.source}</a>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ResultCards;
