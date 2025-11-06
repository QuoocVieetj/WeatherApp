const path = require('path');

exports.config = {
  runner: 'local',
  port: 4723,
  path: '/',
  specs: [
    path.join(__dirname, 'specs', '**', '*.js')
  ],
  exclude: [],
  maxInstances: 1,
  capabilities: [{
    platformName: 'iOS',
    'appium:deviceName': 'iPhone 15',
    'appium:platformVersion': '18.6',
    'appium:app': './ios/build/Build/Products/Debug-iphonesimulator/WeatherApp.app',
    'appium:automationName': 'XCUITest',
    'appium:bundleId': 'com.anonymous.WeatherApp',
    'appium:newCommandTimeout': 300,
    'appium:wdaLaunchTimeout': 60000,
  }],
  logLevel: 'info',
  bail: 0,
  baseUrl: 'http://localhost',
  waitforTimeout: 10000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  services: [
    ['@wdio/appium-service', {
      args: {
        relaxedSecurity: true,
      }
    }]
  ],
  framework: 'mocha',
  reporters: ['spec'],
  autoCompileOpts: {
    autoCompile: false
  },
  mochaOpts: {
    ui: 'bdd',
    timeout: 60000,
    require: []
  },
  before: function (capabilities, specs) {
    // Thêm helper functions nếu cần
  },
  afterTest: function(test, context, { error, result, duration, passed, retries }) {
    if (error) {
      // Chụp ảnh màn hình khi lỗi
      driver.saveScreenshot(`./tests/e2e/screenshots/error-${Date.now()}.png`);
    }
  }
};

