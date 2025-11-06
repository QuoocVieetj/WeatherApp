const baseConfig = require('./wdio.conf.js').config;

exports.config = {
  ...baseConfig,
  capabilities: [{
    platformName: 'iOS',
    'appium:deviceName': 'iPhone 16',
    'appium:platformVersion': '18.6',
    'appium:app': '/Users/dangquocviet/Library/Developer/Xcode/DerivedData/WeatherApp-czqhgcthrllrcpaqgxpaejakyhua/Build/Products/Debug-iphonesimulator/WeatherApp.app',
    'appium:automationName': 'XCUITest',
    'appium:bundleId': 'com.anonymous.WeatherApp',
    'appium:newCommandTimeout': 300,
  }],
};

