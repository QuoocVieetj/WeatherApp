# E2E Tests với Appium và WebdriverIO

## Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Cài đặt Appium globally (tùy chọn):
```bash
npm install -g appium
```

3. Cài đặt Appium drivers:
```bash
# iOS (cần Appium 3.x)
npx appium driver install xcuitest

# Android
npx appium driver install uiautomator2
```

**Lưu ý:** Nếu gặp lỗi về version conflict, đảm bảo Appium trong package.json là version `^3.0.0-rc.2` trở lên.

4. Build app để test:
```bash
# iOS
npx expo run:ios

# Android
npx expo run:android
```

5. **Kiểm tra đường dẫn app:**
```bash
# Chạy script để tìm đường dẫn app đã build
npm run test:find-app
```

Script này sẽ:
- Tự động tìm file `.app` trong thư mục `ios`
- Hiển thị đường dẫn đúng nếu tìm thấy
- Hướng dẫn cách build nếu chưa có

**Sau khi build xong, nếu đường dẫn khác với config, cập nhật trong `wdio.conf.ios.js`:**
```javascript
'appium:app': './đường-dẫn-đúng/WeatherApp.app',
```

## Chạy Tests

### iOS
```bash
npm run test:e2e:ios
```

### Android
```bash
npm run test:e2e:android
```

### Cả hai
```bash
npm run test:e2e
```

## Cấu trúc

```
tests/e2e/
├── wdio.conf.js              # Config chính
├── wdio.conf.ios.js          # Config cho iOS
├── wdio.conf.android.js       # Config cho Android
├── helpers/
│   ├── selectors.js          # Selectors cho elements
│   └── utils.js              # Helper functions
└── specs/
    ├── weather-search.spec.js    # Test search functionality
    ├── weather-location.spec.js  # Test location functionality
    └── weather-display.spec.js   # Test weather display
```

## Thêm TestID vào App

Để tests hoạt động, bạn cần thêm `testID` hoặc `accessibilityLabel` vào các components:

### Ví dụ trong React Native:

```tsx
<TextInput
  testID="search-input"
  accessibilityLabel="search-input"
  ...
/>

<TouchableOpacity
  testID="search-button"
  accessibilityLabel="search-button"
  ...
>
  <Text>Tìm kiếm</Text>
</TouchableOpacity>
```

## Cấu hình

Sửa file `wdio.conf.*.js` để:
- Thay đổi device name
- Thay đổi app path
- Thay đổi bundle ID / package name

## Troubleshooting

1. **Appium không kết nối được**: Kiểm tra Appium đang chạy trên port 4723
2. **Không tìm thấy app**: Kiểm tra app path trong capabilities
3. **Timeout errors**: Tăng `newCommandTimeout` và `waitforTimeout`

## Lưu ý

- Tests cần app được build và cài đặt trên simulator/emulator
- Cần cấp quyền location khi test location features
- Một số tests có thể fail trên simulator nếu GPS không được mock đúng

