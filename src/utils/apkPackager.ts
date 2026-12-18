import JSZip from 'jszip';

export async function generateAndroidApkBundle(appUrl: string): Promise<Blob> {
  const zip = new JSZip();
  const cleanUrl = appUrl.replace(/\/+$/, '');

  zip.file(
    'package.json',
    JSON.stringify(
      {
        name: 'sumon-letterhead-maker-android',
        version: '1.0.0',
        private: true,
        description: 'Android APK wrapper for Sumon Letterhead Maker',
        scripts: {
          'cap:sync': 'npx cap sync android',
          'cap:open': 'npx cap open android',
          'apk:debug': 'cd android && ./gradlew assembleDebug',
        },
        dependencies: {
          '@capacitor/android': '^7.0.0',
          '@capacitor/core': '^7.0.0',
        },
        devDependencies: {
          '@capacitor/cli': '^7.0.0',
        },
      },
      null,
      2
    )
  );

  zip.file(
    'capacitor.config.ts',
    `import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sumon.letterheadmaker',
  appName: 'সুমন লেটার হেড মেকার',
  webDir: 'www',
  server: {
    url: '${cleanUrl}',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#0f7a3a',
  },
};

export default config;
`
  );

  zip.file(
    'www/index.html',
    `<!doctype html>
<html lang="bn">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
    <title>সুমন লেটার হেড মেকার</title>
  </head>
  <body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f4f6f5;color:#14241b;text-align:center;padding:24px;">
    <div>
      <h1 style="color:#0f7a3a;margin-bottom:8px;">সুমন লেটার হেড মেকার</h1>
      <p>লোড হচ্ছে... ইন্টারনেট সংযোগ পরীক্ষা করুন অথবা www ফোল্ডারে আপনার বিল্ড কপি করুন।</p>
    </div>
  </body>
</html>
`
  );

  zip.file(
    '.github/workflows/build-android-apk.yml',
    `name: Build Android APK

on:
  workflow_dispatch:
  push:
    branches: [ main ]

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Install dependencies
        run: npm install

      - name: Add Android platform
        run: npx cap add android

      - name: Sync Capacitor
        run: npx cap sync android

      - name: Build Debug APK
        run: |
          cd android
          chmod +x gradlew
          ./gradlew assembleDebug

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: sumon-letterhead-maker-apk
          path: android/app/build/outputs/apk/debug/app-debug.apk
`
  );

  zip.file(
    'README_APK_BUILD.md',
    `# সুমন লেটার হেড মেকার — Android APK বিল্ড গাইড

এই প্যাকেজটি দিয়ে আপনি ২টি সহজ উপায়ে **Android (.apk)** ফাইল তৈরি করতে পারবেন:

## উপায় ১: GitHub Actions দিয়ে ফ্রি ক্লাউড APK তৈরি (পিসি বা Android Studio ছাড়াই)
1. GitHub-এ একটি নতুন Repository তৈরি করে এই ফোল্ডারের সব ফাইল আপলোড করুন।
2. Repository-র **Actions** ট্যাবে গিয়ে **Build Android APK** workflow-টি চালান (**Run workflow**)।
3. ২–৩ মিনিট পর **sumon-letterhead-maker-apk** থেকে \`app-debug.apk\` ডাউনলোড করে আপনার ফোনে ইনস্টল করুন।

## উপায় ২: লোকাল কম্পিউটার / Android Studio দিয়ে
\`\`\`bash
npm install
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
\`\`\`
তৈরি হওয়া APK ফাইলটি পাবেন: \`android/app/build/outputs/apk/debug/app-debug.apk\`

## উপায় ৩: PWABuilder (কোনো কোড ছাড়াই APK)
1. আপনার অ্যাপের লাইভ URL (\`${cleanUrl}\`) কপি করুন।
2. \`https://www.pwabuilder.com\` ভিজিট করে URL-টি পেস্ট করুন এবং **Package for Stores → Android** থেকে সরাসরি signed APK ডাউনলোড করুন।
`
  );

  return zip.generateAsync({type: 'blob'});
}
