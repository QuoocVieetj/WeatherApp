const selectors = require('../helpers/selectors');
const utils = require('../helpers/utils');

describe('Weather App - Search Functionality', () => {
  beforeEach(async () => {
    // Reset app state nếu cần
    await driver.launchApp();
    await utils.waitForLoadingToDisappear();
  });

  it('should display default weather for Hồ Chí Minh on app launch', async () => {
    // Kiểm tra city name hiển thị
    const cityName = await utils.getText(selectors.cityName);
    expect(cityName).toContain('Hồ Chí Minh');
    
    // Kiểm tra temperature hiển thị
    const temperature = await utils.getText(selectors.temperature);
    expect(temperature).toMatch(/\d+°/);
    
    // Kiểm tra weather condition hiển thị
    const condition = await utils.getText(selectors.weatherCondition);
    expect(condition).toBeTruthy();
  });

  it('should search for a city successfully', async () => {
    // Tap vào search input
    await utils.tapElement(selectors.searchInput);
    
    // Nhập tên thành phố
    await utils.typeText(selectors.searchInput, 'Hà Nội');
    
    // Tap nút tìm kiếm
    await utils.tapElement(selectors.searchButton);
    
    // Chờ loading
    await utils.waitForLoadingToDisappear();
    
    // Kiểm tra city name đã thay đổi
    const cityName = await utils.getText(selectors.cityName);
    expect(cityName).toContain('Hà Nội');
    
    // Kiểm tra weather data hiển thị
    const temperature = await utils.getText(selectors.temperature);
    expect(temperature).toMatch(/\d+°/);
  });

  it('should show suggestions when typing Vietnamese provinces', async () => {
    // Tap vào search input
    await utils.tapElement(selectors.searchInput);
    
    // Nhập một phần tên tỉnh
    await utils.typeText(selectors.searchInput, 'Hà');
    
    // Chờ suggestions xuất hiện
    await driver.pause(1000);
    
    // Kiểm tra có suggestion chips
    const suggestions = await driver.$$(selectors.suggestionChip);
    expect(suggestions.length).toBeGreaterThan(0);
    
    // Tap vào suggestion đầu tiên
    await suggestions[0].click();
    
    // Chờ loading
    await utils.waitForLoadingToDisappear();
    
    // Kiểm tra đã tìm kiếm thành công
    const cityName = await utils.getText(selectors.cityName);
    expect(cityName).toBeTruthy();
  });

  it('should clear search input on focus', async () => {
    // Tap vào search input
    await utils.tapElement(selectors.searchInput);
    
    // Kiểm tra input đã được clear
    const inputValue = await driver.$(selectors.searchInput).getValue();
    expect(inputValue).toBe('');
  });

  it('should display error message for invalid city', async () => {
    // Tap vào search input
    await utils.tapElement(selectors.searchInput);
    
    // Nhập tên thành phố không hợp lệ
    await utils.typeText(selectors.searchInput, 'InvalidCity123');
    
    // Tap nút tìm kiếm
    await utils.tapElement(selectors.searchButton);
    
    // Chờ loading
    await utils.waitForLoadingToDisappear();
    
    // Kiểm tra error message hiển thị
    const errorMessage = await utils.getText(selectors.errorMessage);
    expect(errorMessage).toContain('Không tìm thấy');
  });

  it('should save search history', async () => {
    // Tìm kiếm một thành phố
    await utils.tapElement(selectors.searchInput);
    await utils.typeText(selectors.searchInput, 'Đà Nẵng');
    await utils.tapElement(selectors.searchButton);
    await utils.waitForLoadingToDisappear();
    
    // Tap lại search input
    await utils.tapElement(selectors.searchInput);
    
    // Kiểm tra history chips xuất hiện
    const historyChips = await driver.$$(selectors.historyChip);
    expect(historyChips.length).toBeGreaterThan(0);
    
    // Kiểm tra có "Đà Nẵng" trong history
    const historyTexts = await Promise.all(
      historyChips.map(chip => chip.getText())
    );
    expect(historyTexts.some(text => text.includes('Đà Nẵng'))).toBe(true);
  });

  it('should delete history item', async () => {
    // Đảm bảo có history
    await utils.tapElement(selectors.searchInput);
    await driver.pause(500);
    
    const historyChips = await driver.$$(selectors.historyChip);
    if (historyChips.length === 0) {
      // Tạo history nếu chưa có
      await utils.typeText(selectors.searchInput, 'Test City');
      await utils.tapElement(selectors.searchButton);
      await utils.waitForLoadingToDisappear();
      await utils.tapElement(selectors.searchInput);
      await driver.pause(500);
    }
    
    const chipsBefore = await driver.$$(selectors.historyChip);
    const countBefore = chipsBefore.length;
    
    // Tap nút xóa
    const deleteButtons = await driver.$$(selectors.historyDelete);
    if (deleteButtons.length > 0) {
      await deleteButtons[0].click();
      await driver.pause(500);
      
      // Kiểm tra số lượng history đã giảm
      const chipsAfter = await driver.$$(selectors.historyChip);
      expect(chipsAfter.length).toBeLessThan(countBefore);
    }
  });
});

