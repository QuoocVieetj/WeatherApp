const selectors = require('../helpers/selectors');
const utils = require('../helpers/utils');

describe('Weather App - Weather Display', () => {
  beforeEach(async () => {
    await driver.launchApp();
    await utils.waitForLoadingToDisappear();
  });

  it('should display current weather card with all information', async () => {
    // Kiểm tra weather card hiển thị
    const card = await utils.waitForElement(selectors.currentWeatherCard);
    expect(card).toBeTruthy();
    
    // Kiểm tra city name
    const cityName = await utils.getText(selectors.cityName);
    expect(cityName).toBeTruthy();
    
    // Kiểm tra temperature
    const temperature = await utils.getText(selectors.temperature);
    expect(temperature).toMatch(/\d+°/);
    
    // Kiểm tra weather condition
    const condition = await utils.getText(selectors.weatherCondition);
    expect(condition).toBeTruthy();
    
    // Kiểm tra humidity
    const humidity = await utils.getText(selectors.humidity);
    expect(humidity).toMatch(/\d+%/);
    
    // Kiểm tra wind speed
    const windSpeed = await utils.getText(selectors.windSpeed);
    expect(windSpeed).toMatch(/\d+ km\/h/);
  });

  it('should display hourly forecast', async () => {
    // Scroll đến hourly section
    await utils.scrollToElement(selectors.hourlySection);
    
    // Kiểm tra hourly items hiển thị
    const hourlyItems = await driver.$$(selectors.hourlyItem);
    expect(hourlyItems.length).toBeGreaterThan(0);
    
    // Kiểm tra item đầu tiên có "Bây giờ"
    if (hourlyItems.length > 0) {
      const firstItemText = await hourlyItems[0].getText();
      expect(firstItemText).toContain('Bây giờ');
    }
  });

  it('should display 7-day forecast', async () => {
    // Scroll đến daily section
    await utils.scrollToElement(selectors.dailySection);
    
    // Kiểm tra daily items hiển thị
    const dailyItems = await driver.$$(selectors.dailyItem);
    expect(dailyItems.length).toBeGreaterThanOrEqual(7);
    
    // Kiểm tra mỗi item có thông tin đầy đủ
    if (dailyItems.length > 0) {
      const firstItemText = await dailyItems[0].getText();
      expect(firstItemText).toContain('°C');
    }
  });

  it('should update weather when pulling to refresh', async () => {
    // Lấy temperature ban đầu
    const tempBefore = await utils.getText(selectors.temperature);
    
    // Pull to refresh (scroll down rồi scroll up)
    await driver.execute('mobile: scroll', {
      direction: 'down',
      distance: 200,
    });
    await driver.pause(500);
    await driver.execute('mobile: scroll', {
      direction: 'up',
      distance: 200,
    });
    
    // Chờ refresh
    await utils.waitForLoadingToDisappear();
    
    // Kiểm tra temperature vẫn hiển thị (có thể giống hoặc khác)
    const tempAfter = await utils.getText(selectors.temperature);
    expect(tempAfter).toMatch(/\d+°/);
  });

  it('should display date in Vietnamese format', async () => {
    // Kiểm tra date hiển thị trong card
    const card = await driver.$(selectors.currentWeatherCard);
    const cardText = await card.getText();
    
    // Kiểm tra có các từ tiếng Việt như "Thứ", "tháng"
    expect(cardText).toMatch(/Thứ|tháng/);
  });

  it('should display weather descriptions in Vietnamese', async () => {
    // Kiểm tra weather condition là tiếng Việt
    const condition = await utils.getText(selectors.weatherCondition);
    
    // Các từ tiếng Việt phổ biến
    const vietnameseWords = [
      'Trời quang', 'Mưa', 'Nhiều mây', 'Sương mù', 
      'Dông', 'Mưa nhẹ', 'Mưa lớn'
    ];
    
    const hasVietnamese = vietnameseWords.some(word => 
      condition.includes(word)
    );
    expect(hasVietnamese).toBe(true);
  });
});

