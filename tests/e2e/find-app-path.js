#!/usr/bin/env node

/**
 * Script để tìm đường dẫn app .app file cho Appium tests
 */

const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '../..');

// Các đường dẫn có thể có của app
const possiblePaths = [
  // Expo standalone build
  path.join(projectRoot, 'ios', 'build', 'Build', 'Products', 'Debug-iphonesimulator', 'WeatherApp.app'),
  path.join(projectRoot, 'ios', 'build', 'Build', 'Products', 'Release-iphonesimulator', 'WeatherApp.app'),
  
  // Xcode build thông thường
  path.join(projectRoot, 'ios', 'build', 'Debug-iphonesimulator', 'WeatherApp.app'),
  path.join(projectRoot, 'ios', 'build', 'Release-iphonesimulator', 'WeatherApp.app'),
  
];

// Tìm trong DerivedData
const homeDir = process.env.HOME || '';
const derivedDataPath = path.join(homeDir, 'Library', 'Developer', 'Xcode', 'DerivedData');

if (fs.existsSync(derivedDataPath)) {
  try {
    const derivedDataDirs = fs.readdirSync(derivedDataPath);
    for (const dir of derivedDataDirs) {
      const possibleAppPath = path.join(derivedDataPath, dir, 'Build', 'Products', 'Debug-iphonesimulator', 'WeatherApp.app');
      if (fs.existsSync(possibleAppPath)) {
        possiblePaths.push(possibleAppPath);
      }
    }
  } catch (e) {
    // Ignore errors
  }
}

console.log('🔍 Đang tìm file .app...\n');

// Tìm trong thư mục ios nếu có
const iosDir = path.join(projectRoot, 'ios');
if (fs.existsSync(iosDir)) {
  console.log('📁 Tìm trong thư mục ios...');
  
  function findAppInDir(dir, maxDepth = 5, currentDepth = 0) {
    if (currentDepth > maxDepth) return null;
    
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        
        if (entry.isDirectory()) {
          if (entry.name.endsWith('.app')) {
            return fullPath;
          }
          
          // Skip node_modules và các thư mục lớn
          if (['node_modules', '.git', 'Pods', 'build'].includes(entry.name)) {
            continue;
          }
          
          const found = findAppInDir(fullPath, maxDepth, currentDepth + 1);
          if (found) return found;
        }
      }
    } catch (e) {
      // Ignore permission errors
    }
    
    return null;
  }
  
  const found = findAppInDir(iosDir);
  if (found) {
    const relativePath = path.relative(projectRoot, found);
    const absolutePath = path.resolve(found);
    console.log(`✅ Tìm thấy: ${relativePath}`);
    console.log(`\n📝 Cập nhật wdio.conf.ios.js với đường dẫn (chọn một):`);
    console.log(`   'appium:app': '${relativePath}',  // Relative path`);
    console.log(`   'appium:app': '${absolutePath}',  // Absolute path (ổn định hơn)`);
    process.exit(0);
  }
}

// Kiểm tra các đường dẫn có thể
console.log('📁 Kiểm tra các đường dẫn thông thường...');
for (const appPath of possiblePaths) {
  if (fs.existsSync(appPath)) {
    const relativePath = path.relative(projectRoot, appPath);
    const absolutePath = path.resolve(appPath);
    console.log(`✅ Tìm thấy: ${relativePath}`);
    console.log(`\n📝 Cập nhật wdio.conf.ios.js với đường dẫn (chọn một):`);
    console.log(`   'appium:app': '${relativePath}',  // Relative path`);
    console.log(`   'appium:app': '${absolutePath}',  // Absolute path (ổn định hơn)`);
    process.exit(0);
  }
}

console.log('❌ Không tìm thấy file .app\n');
console.log('💡 Hướng dẫn:');
console.log('1. Build app trước:');
console.log('   npx expo run:ios');
console.log('');
console.log('2. Hoặc build bằng Xcode:');
console.log('   - Mở ios/WeatherApp.xcworkspace trong Xcode');
console.log('   - Chọn Product > Build (Cmd+B)');
console.log('   - Sau đó chạy script này lại để tìm đường dẫn');
console.log('');
console.log('3. Nếu app đã được build, có thể đường dẫn là:');
console.log('   ~/Library/Developer/Xcode/DerivedData/...');
process.exit(1);

