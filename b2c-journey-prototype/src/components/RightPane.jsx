import React from 'react';
import ResultCards from './ResultCards';
import ProductDetail from './ProductDetail';
import Checkout from './Checkout';
import Payment from './Payment';
import Confirmation from './Confirmation';

const RightPane = ({ state, data, selectedItem, onAction, onBack }) => {
  switch (state) {
    case 'LIST':
      return <ResultCards data={data} />;
    case 'DETAIL':
      return <ProductDetail item={selectedItem} onBack={onBack} />;
    case 'CHECKOUT':
      return <Checkout item={selectedItem} onNext={() => onAction('GO_TO_PAYMENT')} onBack={onBack} />;
    case 'PAYMENT':
      return <Payment item={selectedItem} onNext={() => onAction('PAYMENT_SUCCESS')} />;
    case 'CONFIRMATION':
      return <Confirmation item={selectedItem} />;
    case 'IDLE':
    default:
      return (
        <div className="empty-state">
          <h3>Welcome to DealHunter AI</h3>
          <p>Ask me to help you find flights or products!</p>
        </div>
      );
  }
};

export default RightPane;
