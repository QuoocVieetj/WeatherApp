// Selectors cho các elements trong app
module.exports = {
  // Search bar
  searchInput: '~search-input', // accessibilityLabel hoặc testID
  searchButton: '~search-button',
  locationButton: '~location-button',
  
  // Weather card
  currentWeatherCard: '~current-weather-card',
  cityName: '~city-name',
  temperature: '~temperature',
  weatherCondition: '~weather-condition',
  humidity: '~humidity',
  windSpeed: '~wind-speed',
  
  // Hourly forecast
  hourlySection: '~hourly-section',
  hourlyItem: '~hourly-item',
  
  // Daily forecast
  dailySection: '~daily-section',
  dailyItem: '~daily-item',
  
  // History chips
  historyChip: '~history-chip',
  historyDelete: '~history-delete',
  
  // Suggestions
  suggestionChip: '~suggestion-chip',
  
  // Error messages
  errorMessage: '~error-message',
  loadingIndicator: '~loading-indicator',
};

