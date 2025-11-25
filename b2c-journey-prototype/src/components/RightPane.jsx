import React from 'react';
import ResultCards from './ResultCards';
import ProductDetail from './ProductDetail';
import Checkout from './Checkout';
import Payment from './Payment';
import Confirmation from './Confirmation';

const RightPane = ({ state, data, selectedItem, onAction }) => {
  switch (state) {
    case 'LIST':
      return <ResultCards data={data} />;
    case 'DETAIL':
      return <ProductDetail item={selectedItem} />;
    case 'CHECKOUT':
      return <Checkout item={selectedItem} onNext={() => onAction('GO_TO_PAYMENT')} />;
    case 'PAYMENT':
      return <Payment item={selectedItem} onNext={() => onAction('PAYMENT_SUCCESS')} />;
    case 'CONFIRMATION':
      return <Confirmation item={selectedItem} />;
    case 'IDLE':
    default:
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#888' }}>
          <h3>Ask me to help you find flights or products!</h3>
        </div>
      );
  }
};

export default RightPane;
