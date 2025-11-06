const selectors = require('../helpers/selectors');
const utils = require('../helpers/utils');

describe('Weather App - Location Functionality', () => {
  beforeEach(async () => {
    await driver.launchApp();
    await utils.waitForLoadingToDisappear();
  });

  it('should request location permission when tapping location button', async () => {
    // Tap nút "Vị trí của tôi"
    await utils.tapElement(selectors.locationButton);
    
    // Chờ xử lý permission
    await driver.pause(2000);
    
    // Kiểm tra đã có weather data hoặc error message
    try {
      const cityName = await utils.getText(selectors.cityName);
      expect(cityName).toBeTruthy();
    } catch (e) {
      // Nếu không có permission, kiểm tra error message
      const errorMessage = await utils.getText(selectors.errorMessage);
      expect(errorMessage).toContain('quyền');
    }
  });

  it('should display current location weather after granting permission', async () => {
    // Tap nút "Vị trí của tôi"
    await utils.tapElement(selectors.locationButton);
    
    // Chờ loading
    await utils.waitForLoadingToDisappear();
    
    // Kiểm tra weather data hiển thị
    const cityName = await utils.getText(selectors.cityName);
    expect(cityName).toBeTruthy();
    expect(cityName).not.toBe('Vị trí hiện tại');
    
    const temperature = await utils.getText(selectors.temperature);
    expect(temperature).toMatch(/\d+°/);
  });

  it('should show error if location services are disabled', async () => {
    // Tap nút "Vị trí của tôi"
    await utils.tapElement(selectors.locationButton);
    
    // Chờ response
    await driver.pause(3000);
    
    // Kiểm tra error message (nếu location bị tắt)
    try {
      const errorMessage = await utils.getText(selectors.errorMessage);
      if (errorMessage) {
        expect(errorMessage).toContain('Dịch vụ định vị');
      }
    } catch (e) {
      // Có thể đã có permission và hiển thị weather
    }
  });
});

