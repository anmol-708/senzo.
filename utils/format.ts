/**
 * Formats numbers into a compact gaming format (K, M, B).
 * Adheres to specific request: 
 * > 1000 = K
 * > 10 Lakh (1,000,000) = 10M (This implies 1 Lakh = 1M unit)
 * > Billion follows after.
 */
export const formatCompactNumber = (num: number): string => {
  if (num === 0) return '0';
  
  const absNum = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  // Custom Scaling based on request "10 Lakh (1,000,000) = 10M"
  // This means the 'M' unit is 100,000 (1 Lakh)
  
  if (absNum >= 100000000) { // 1000 Lakhs = 100M in this logic = 1B? 
    // We'll treat 10^8 as the Billion threshold to stay consistent with the 100x jumps
    return sign + (absNum / 100000000).toFixed(1).replace(/\.0$/, '') + 'B';
  }
  
  if (absNum >= 100000) { // 1 Lakh
    return sign + (absNum / 100000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  
  if (absNum >= 1000) {
    return sign + (absNum / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  
  return sign + absNum.toString();
};