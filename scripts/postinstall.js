/**
 * Postinstall script to patch React Native Gradle plugin for JDK 21 compatibility.
 * Required because our environment has JDK 21 and RN 0.83 hardcodes JDK 17.
 */
const fs = require('fs');
const path = require('path');

// Patch jvmToolchain(17) -> jvmToolchain(21) in gradle plugin build files
const toolchainFiles = [
  'node_modules/@react-native/gradle-plugin/settings-plugin/build.gradle.kts',
  'node_modules/@react-native/gradle-plugin/react-native-gradle-plugin/build.gradle.kts',
  'node_modules/@react-native/gradle-plugin/shared/build.gradle.kts',
  'node_modules/@react-native/gradle-plugin/shared-testutil/build.gradle.kts',
];

let patchCount = 0;

toolchainFiles.forEach((relPath) => {
  const fullPath = path.resolve(__dirname, '..', relPath);
  if (fs.existsSync(fullPath)) {
    let content = fs.readFileSync(fullPath, 'utf8');
    if (content.includes('jvmToolchain(17)')) {
      content = content.replace(/jvmToolchain\(17\)/g, 'jvmToolchain(21)');
      fs.writeFileSync(fullPath, content, 'utf8');
      patchCount++;
    }
  }
});

// Patch JdkConfiguratorUtils.kt: VERSION_17 -> VERSION_21, jvmToolchain(17) -> jvmToolchain(21)
const configuratorPath = path.resolve(
  __dirname,
  '..',
  'node_modules/@react-native/gradle-plugin/react-native-gradle-plugin/src/main/kotlin/com/facebook/react/utils/JdkConfiguratorUtils.kt',
);
if (fs.existsSync(configuratorPath)) {
  let content = fs.readFileSync(configuratorPath, 'utf8');
  let changed = false;
  if (content.includes('VERSION_17')) {
    content = content.replace(/VERSION_17/g, 'VERSION_21');
    changed = true;
  }
  if (content.includes('jvmToolchain(17)')) {
    content = content.replace(/jvmToolchain\(17\)/g, 'jvmToolchain(21)');
    changed = true;
  }
  if (changed) {
    fs.writeFileSync(configuratorPath, content, 'utf8');
    patchCount++;
  }
}

// Patch react-native-nitro-modules package.json to remove codegenConfig
// Nitro modules has its own native build system and doesn't use RN's standard codegen
const nitroPackageJson = path.resolve(
  __dirname,
  '..',
  'node_modules/react-native-nitro-modules/package.json',
);
if (fs.existsSync(nitroPackageJson)) {
  try {
    const pkg = JSON.parse(fs.readFileSync(nitroPackageJson, 'utf8'));
    if (pkg.codegenConfig) {
      delete pkg.codegenConfig;
      fs.writeFileSync(nitroPackageJson, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
      patchCount++;
    }
  } catch (e) {
    console.warn('[FocusDose] Failed to patch nitro-modules:', e.message);
  }
}

// Patch nitro-modules build.gradle to not apply react plugin (causes codegen autolinking issues)
const nitroBuildGradle = path.resolve(
  __dirname,
  '..',
  'node_modules/react-native-nitro-modules/android/build.gradle',
);
if (fs.existsSync(nitroBuildGradle)) {
  let content = fs.readFileSync(nitroBuildGradle, 'utf8');
  if (content.includes('apply plugin: "com.facebook.react"') && !content.includes('// PATCHED:')) {
    content = content.replace(
      /if \(isNewArchitectureEnabled\(\)\) \{\n\s+apply plugin: "com\.facebook\.react"\n\}/,
      '// PATCHED: Disabled react plugin to avoid codegen autolinking conflict\n// if (isNewArchitectureEnabled()) {\n//   apply plugin: "com.facebook.react"\n// }'
    );
    content = content.replace(
      /if \(isNewArchitectureEnabled\(\)\) \{\n\s+react \{[\s\S]*?\}\n\}/,
      '// PATCHED: Disabled react block\n// if (isNewArchitectureEnabled()) {\n//   react { ... }\n// }'
    );
    fs.writeFileSync(nitroBuildGradle, content, 'utf8');
    patchCount++;
  }
}

// Create stub codegen directory for nitro-modules to satisfy autolinking
const nitroCodegenDir = path.resolve(
  __dirname,
  '..',
  'node_modules/react-native-nitro-modules/android/build/generated/source/codegen/jni',
);
if (!fs.existsSync(nitroCodegenDir)) {
  fs.mkdirSync(nitroCodegenDir, {recursive: true});
  const stubCMake = `# Stub CMakeLists.txt for NitroModules codegen compatibility
# NitroModules uses its own native build system, this is just a placeholder
cmake_minimum_required(VERSION 3.13)

# Create an empty interface library to satisfy autolinking requirements
add_library(react_codegen_NitroModules INTERFACE)
`;
  fs.writeFileSync(path.join(nitroCodegenDir, 'CMakeLists.txt'), stubCMake, 'utf8');
  patchCount++;
}

if (patchCount > 0) {
  console.log(`[FocusDose] Patched ${patchCount} files for compatibility`);
}
