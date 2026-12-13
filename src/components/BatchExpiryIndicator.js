import React from 'react';
import { getBatchExpiryLabel, getBatchExpiryStatus } from '../batchUtils';

function BatchExpiryIndicator({ expiryDate, children }) {
  const status = getBatchExpiryStatus(expiryDate);

  return (
    <span className="batch-expiry-cell">
      <span>{children}</span>
      {status && (
        <span className={`batch-expiry-indicator ${status}`}>
          {getBatchExpiryLabel(expiryDate)}
        </span>
      )}
    </span>
  );
}

export default BatchExpiryIndicator;
