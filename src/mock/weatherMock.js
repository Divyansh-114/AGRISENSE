export const mockWeather = {
  current: {
    location: 'Kanpur, Uttar Pradesh',
    temp: 32,
    condition: 'Partly Cloudy',
    humidity: 62,
    wind: 12,
    rainfall: 0,
    lastUpdated: '14 Aug 2025, 10:30 AM'
  },
  forecast: [
    { day: 'Fri', date: '15 Aug', min: 25, max: 33, condition: 'Sunny' },
    { day: 'Sat', date: '16 Aug', min: 26, max: 34, condition: 'Sunny' },
    { day: 'Sun', date: '17 Aug', min: 24, max: 32, condition: 'Cloudy' },
    { day: 'Mon', date: '18 Aug', min: 24, max: 31, condition: 'Rain' },
    { day: 'Tue', date: '19 Aug', min: 23, max: 30, condition: 'Rain' },
    { day: 'Wed', date: '20 Aug', min: 25, max: 33, condition: 'Partly Cloudy' },
    { day: 'Thu', date: '21 Aug', min: 25, max: 34, condition: 'Sunny' }
  ],
  rainfallChart: [
    { day: 'Fri', rainfall: 0 },
    { day: 'Sat', rainfall: 0 },
    { day: 'Sun', rainfall: 2 },
    { day: 'Mon', rainfall: 15 },
    { day: 'Tue', rainfall: 18 },
    { day: 'Wed', rainfall: 4 },
    { day: 'Thu', rainfall: 0 }
  ],
  insights: [
    'Good weather for irrigation and fertilization today.',
    'Light rain expected on Sun, plan accordingly.',
    'Maintain good drainage in fields for Mon-Tue heavy rain.'
  ]
};
