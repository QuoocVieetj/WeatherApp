// Helper functions cho tests
const selectors = require('./selectors');

module.exports = {
  // Wait for element to be visible
  waitForElement: async (elementId, timeout = 10000) => {
    const element = await driver.$(elementId);
    await element.waitForDisplayed({ timeout });
    return element;
  },

  // Tap on element
  tapElement: async (elementId) => {
    const element = await driver.$(elementId);
    await element.waitForDisplayed();
    await element.click();
  },

  // Type text into input
  typeText: async (elementId, text) => {
    const element = await driver.$(elementId);
    await element.waitForDisplayed();
    await element.clearValue();
    await element.setValue(text);
  },

  // Get text from element
  getText: async (elementId) => {
    const element = await driver.$(elementId);
    await element.waitForDisplayed();
    return await element.getText();
  },

  // Scroll to element
  scrollToElement: async (elementId) => {
    const element = await driver.$(elementId);
    await element.scrollIntoView();
    return element;
  },

  // Wait for loading to disappear
  waitForLoadingToDisappear: async (timeout = 10000) => {
    try {
      const loading = await driver.$(selectors.loadingIndicator);
      await loading.waitForDisplayed({ timeout: 5000 });
      await loading.waitForDisplayed({ timeout, reverse: true });
    } catch (e) {
      // Loading might not appear, that's okay
    }
  },
};

