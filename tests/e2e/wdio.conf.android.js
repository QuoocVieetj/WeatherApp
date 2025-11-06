const baseConfig = require('./wdio.conf.js').config;

exports.config = {
  ...baseConfig,
  capabilities: [{
    platformName: 'Android',
    'appium:deviceName': 'Android Emulator',
    'appium:platformVersion': '13.0',
    'appium:app': './android/app/build/outputs/apk/debug/app-debug.apk',
    'appium:automationName': 'UiAutomator2',
    'appium:appPackage': 'com.weatherapp',
    'appium:appActivity': '.MainActivity',
    'appium:newCommandTimeout': 300,
  }],
};

