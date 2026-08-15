export const mockCropRecommendations = {
  'SN-AX12B7': {
    sensorId: 'SN-AX12B7',
    crop: 'Wheat',
    confidence: 92,
    suitability: 'Highly Suitable',
    description: 'Wheat is highly suitable for your soil conditions and current environment.',
    soilData: {
      ph: 6.8,
      moisture: 22,
      nitrogen: 45,
      phosphorus: 40,
      potassium: 180,
      organicMatter: 2.1,
      ec: 0.78,
      temperature: 28
    }
  }
};

export const mockAlternativeCropAnalysis = {
  crop: 'Rice',
  suitability: 'NOT SUITABLE', // SUITABLE, PARTIALLY SUITABLE, NOT SUITABLE
  summaryMessage: '3 parameters need attention',
  parameters: [
    { name: 'pH', current: '6.8', required: '5.5 - 6.5', status: 'High', action: 'Reduce pH slightly' },
    { name: 'Nitrogen', current: '45 kg/ha', required: '80 - 120 kg/ha', status: 'Low', action: 'Increase by approximately 35 kg/ha' },
    { name: 'Phosphorus', current: '40 kg/ha', required: '30 - 60 kg/ha', status: 'Good', action: 'No change required' },
    { name: 'Potassium', current: '180 kg/ha', required: '120 - 200 kg/ha', status: 'Good', action: 'No change required' },
    { name: 'Moisture', current: '22%', required: '30 - 40%', status: 'Low', action: 'Increase moisture' },
  ],
  missingComponents: [
    { name: 'Nitrogen', current: '45 kg/ha', required: '80 - 120 kg/ha', deficit: '~35 kg/ha', type: 'deficit' },
    { name: 'Moisture', current: '22%', required: '30 - 40%', deficit: '~8%', type: 'deficit' },
    { name: 'pH', current: '6.8', required: '5.5 - 6.5', status: 'Slightly high', type: 'status' }
  ],
  recommendedActions: [
    'Increase nitrogen according to soil requirement',
    'Improve soil moisture',
    'Adjust soil pH'
  ]
};
