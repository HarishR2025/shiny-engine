import React, { useState } from 'react';
import ResultCards from './ResultCards';
import ProductDetail from './ProductDetail';
import Checkout from './Checkout';
import Payment from './Payment';
import Confirmation from './Confirmation';

const RightPane = ({ state, data, selectedItem, onAction, onBack, rawSearchData }) => {
  const [showRawData, setShowRawData] = useState(false);

  let content;
  switch (state) {
    case 'LIST':
      content = <ResultCards data={data} />;
      break;
    case 'DETAIL':
      content = <ProductDetail item={selectedItem} onBack={onBack} />;
      break;
    case 'CHECKOUT':
      content = <Checkout item={selectedItem} onNext={() => onAction('GO_TO_PAYMENT')} onBack={onBack} />;
      break;
    case 'PAYMENT':
      content = <Payment item={selectedItem} onNext={() => onAction('PAYMENT_SUCCESS')} />;
      break;
    case 'CONFIRMATION':
      content = <Confirmation item={selectedItem} />;
      break;
    case 'IDLE':
    default:
      content = (
        <div className="empty-state">
          <h3>Welcome to DealHunter AI</h3>
          <p>Ask me to help you find flights or products!</p>
        </div>
      );
  }

  return (
      <>
        {content}

        {rawSearchData && (
            <div className="raw-data-container">
                <button
                    className="raw-data-toggle"
                    onClick={() => setShowRawData(!showRawData)}
                >
                    {showRawData ? 'Hide' : 'Show'} Perplexica Raw Output (Debug)
                </button>

                {showRawData && (
                    <div className="raw-data-pre">
                        <pre>{JSON.stringify(rawSearchData, null, 2)}</pre>
                    </div>
                )}
            </div>
        )}
      </>
  );
};

export default RightPane;
