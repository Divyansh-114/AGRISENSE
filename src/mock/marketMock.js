export const mockMarketPrices = {
  currentPrice: 2125,
  change: 2.5,
  isUp: true,
  lastUpdated: '14 Aug 2025',
  trend: [
    { date: '08 Aug', price: 2050 },
    { date: '09 Aug', price: 2080 },
    { date: '10 Aug', price: 2060 },
    { date: '11 Aug', price: 2100 },
    { date: '12 Aug', price: 2090 },
    { date: '13 Aug', price: 2110 },
    { date: '14 Aug', price: 2125 }
  ],
  markets: [
    { name: 'Kanpur (UP)', price: 2125, change: 2.5, isUp: true, lastUpdated: '14 Aug 2025' },
    { name: 'Lucknow (UP)', price: 2180, change: 3.8, isUp: true, lastUpdated: '14 Aug 2025' },
    { name: 'Delhi', price: 2250, change: 0.5, isUp: false, lastUpdated: '14 Aug 2025' },
    { name: 'Allahabad (UP)', price: 2050, change: 1.1, isUp: true, lastUpdated: '14 Aug 2025' }
  ]
};

export const mockMarketHistory = [];