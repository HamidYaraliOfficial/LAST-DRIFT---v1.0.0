# English guide - Last Drift

## 1) Install on a phone
Copy `APK/lastdrift-1.0.0-release.apk` to the phone, allow installs from your file manager, open it. Android 7.0+, landscape.
If the game hangs on the loading screen or shows a "startup problem" page, take a **screenshot** of it and send it.

## 2) Upload to Cafe Bazaar
Create a new app, upload the APK (package `com.hamidyarali.lastdrift`, 1.0.0 / versionCode 10000), paste texts from `Store/STORE_TEXTS.txt`,
add the 1600x900 images from `Screenshots` and `Store/icon-512.png`, link `Store/PRIVACY_POLICY.md`, choose the age rating yourself.
The APK is signed with the app-specific release key (`APK/CERTIFICATE.txt`), not the debug key. Publishing takes up to 3 working days (Thu/Fri are not working days).

## 3) Rebuild
In `Source`: `npm ci`, `npm test`, `npm run build:apk` (reads the key from `../Keystore`). To update: bump the version in `package.json` (1.0.1 -> versionCode 10001) and sign with the SAME key.

## 4) Signing key
See `Keystore/KEYSTORE_INFO.txt`. Back it up offline; losing it means you can never update the app. The key was generated in a cloud sandbox;
run `node scripts/make-keystore.mjs` locally before the first release if you want a key that only exists on your machine.

## 5) Limitations (honest)
- Not run on a real Android phone or emulator. Tests ran in desktop Chromium through the same virtual origin the shell uses. Please install on a real phone.
- The Android shell (hand-written smali) was built and structurally inspected, not executed.
- FPS, battery and memory were not measured on a device; use Graphics = Low on weak phones.
- Audio is synthesized in code and was only checked for runtime errors, not listened to.
- Positions of floating objects are not saved (they respawn after loading).
- The Gradle project and GitHub workflow are written but were not executed.
