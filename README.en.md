# Pet Calendar 2027 · Community Edition

[中文](README.md) · [Service and costs](SERVICE.md) · [Credits and licensing](NOTICE.md) · [贡献 / Contribute](CONTRIBUTING.md) · [隐私 / Privacy](PRIVACY.md) · [安全 / Security](SECURITY.md)

Make a year of wallpapers from photos of a pet you love. Pick a reading style, draw on the illustration or record a memory. Share all 365 images as a ZIP. The community edition ships with Pip, a procedurally illustrated puppy, and original synthesized sounds. Local photo mode needs no account or API key.

## Download and install · v2.3.0

[中文下载与安装](README.md) · [Open the calendar](https://roygzy.github.io/pet-calendar/) · [All release files](https://github.com/Roygzy/pet-calendar/releases/tag/v2.3.0) · [SHA-256 checksums](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/SHA256SUMS.txt)

| Device | Get the app | Install and launch |
| --- | --- | --- |
| **Mac** · macOS 14+ | [Universal DMG](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-macOS-universal.dmg) | For Apple silicon and Intel. Open the disk image, drag **Pet Calendar Community** to Applications, eject the image and launch the app from Applications. |
| **Windows 10 / 11** · x64 | [Setup EXE](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-Windows-x64-Setup.exe) · [Portable ZIP](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-Windows-x64.zip) | Requires Edge or Chrome. Run Setup, select a language and launch from the desktop or Start menu. For the portable build, extract the ZIP and open `PetCalendar-2027.exe`. |
| **HarmonyOS** · phones and tablets | [Browser](https://roygzy.github.io/pet-calendar/) · [Developer HAP](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-HarmonyOS-unsigned.hap) | Open the calendar in your browser. The unsigned HAP is for development only. See below. |
| **iPhone / iPad** | [Open in Safari](https://roygzy.github.io/pet-calendar/) | In Safari, choose **Share → Add to Home Screen**. Turn on **Open as Web App** if shown, tap **Add**, then launch from the new icon. |
| **Android 9+** | [Signed APK](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-Android.apk) | Keep Android System WebView current. Open the APK in Downloads. If prompted, allow installation from the browser or file manager you used only after verifying the source. You can revoke that permission after installation. |

<a href="https://roygzy.github.io/pet-calendar/"><img src="docs/iphone-qr.png" width="138" alt="Scan to open Pet Calendar on your phone" /></a>

**Scan to open on mobile.** Use Safari on iPhone. Launch from your Home Screen while connected and wait until **More** shows **Ready offline**. [Apple’s guide](https://support.apple.com/guide/iphone/iphea86e5236/ios)

**Trust and signing**　The Mac build is ad hoc signed and has not been notarized by Apple. The Windows build has no publisher signature, so you may see an unknown publisher warning. Download only from this project and verify the checksums above. See [Apple’s guidance](https://support.apple.com/en-us/102445) if macOS blocks the app. Keep device protections enabled. The browser app works without installing a desktop binary.

**Native iOS build for developers.** The [unsigned IPA](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-iOS-unsigned.ipa) contains the app and widget for iOS 17+ devices. It cannot be installed directly. Both targets need your own Apple signing team and provisioning profiles. The recommended path is to build the [matching Xcode sources](https://github.com/Roygzy/pet-calendar/archive/refs/tags/v2.3.0.zip) using the instructions below. Native widgets and Shortcuts are not available in the Home Screen web app.

## HarmonyOS and Chinese mobile platforms

| Device or app | Getting started |
| --- | --- |
| **HarmonyOS NEXT / HarmonyOS 5 or later** | Open the [calendar](https://roygzy.github.io/pet-calendar/) in Huawei Browser and bookmark it. Use Add to Home screen if available. Check **More** for offline readiness after the first load. Use this route on devices without APK support. |
| **APK-compatible Huawei, Xiaomi, OPPO, vivo and other phones** | Get the [signed APK](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-Android.apk). Requires permission to install Android apps and an up-to-date WebView. Local features work without Google Play services. |
| **WeChat browser** | Use Share → **Square card for WeChat**, then press and hold the image to save it. If downloads or recording are restricted, use the top-right menu to open the page in your system browser. |
| **HarmonyOS developers** | [Unsigned HAP](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-HarmonyOS-unsigned.hap) for the phone and tablet project, API 12+. Physical devices require Huawei signing and a matching profile. This package cannot be installed by tapping a link. There is no AppGallery listing. See [build and sign](#harmonyos-project). |

**Lunar dates and solar terms**　Choose More → Lunar dates & festivals. Chinese enables this by default. English has its own switch. Select a festival to jump to that date or import the [English calendar](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2027-en.ics) or [Chinese calendar](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2027-zh.ics) into any app that accepts iCalendar. The 37 all-day events mark 24 solar terms and 13 festivals on their China Standard Time dates. They exclude personal entries and official workday adjustments. Cross-checked against the [Hong Kong Observatory conversion table](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/2027e.pdf).

**Send a card**　The square JPEG contains only the visible pet, date, quote and credit. Share through an available system target, or save the image and attach it in WeChat or Moments. No WeChat account integration or SDK is required. The web and native editions have separate local storage.

**Hosting closer to your readers**　A trusted contact can forward the verified files. Administrators can unpack the [static site ZIP](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-Web.zip) at an HTTPS origin or subdirectory with `index.html` as the default page. It bundles the calendar assets without a third-party CDN. Keep the source panel, license and notices intact. Stay online until More shows **Ready offline**. There is no dedicated mainland China mirror.

## First steps

1. Tap, swipe or hold to interact with Pip. Use the sliders at the top for music and effects. On Mac use ⌘D for desktop or window mode and ⌘Q to quit.
2. Pick a style under the quote or tap **New quote**. Use **Draw** to sketch and **Journal** to write or record a thought. Microphone access is only needed to record.
3. Use **My pet** with two or three photos to personalize the year. **Share** exports one wallpaper or a full-year ZIP. The GitHub Pages edition processes photos locally by default and has no paid backend connected.
4. Switch languages from **More**. Data stays in each app, browser or device. Export before uninstalling or clearing storage.

## Licensing and commercial terms

© 2026 Pet Calendar contributors · [GNU AGPL version 3 only](LICENSE) · AGPL-3.0-only

Commercial use and charging for compliant services are permitted. No warranty is provided to the extent permitted by law. Follow the license when distributing modified builds or providing modified versions for remote interaction. Select **Source** in the bottom navigation or download /source.zip from the service. See [corresponding source](SOURCE.md).

Proprietary distribution or hosting on different terms is available by [separate written agreement](COMMERCIAL.md) with the relevant rightsholder. The [CLA](CLA.md) covers upstream contributions. See [brand policy](BRAND.md) and [third-party notices](NOTICE.md), including the upstream MIT notice for Chinese poetry.

<p align="center">
  <img src="docs/home-en.png" alt="Pip on New Year’s Day" width="270" />
  <img src="docs/styles-en.png" alt="Choosing kindness and poetry" width="270" />
</p>

## Try it locally

With Node.js 24 or later, run the following from the repository root.

```sh
node server/app.mjs
```

Open [the local calendar](http://127.0.0.1:8788/). No npm packages are needed. Paid image generation is off by default. Read the [self-hosting guide](SERVICE.md) before deploying the optional service.


Version 2.3.0 includes 365 procedurally drawn illustrations of Pip and independent Chinese and English reading collections. Use More to change languages. The year follows the month and day on your device. On leap day it displays February 28. Choose Today to resume automatic date changes after browsing.

## Personalize the daily reading

1. Tap the style below the quote, or go to More → Daily reading styles. Select one or more of Motivation, Maxims, Philosophy, Kindness and Poetry. Review the preview, then tap Apply to calendar. Cancel discards pending changes.
2. The English collection has 402 selections from English-language works and traditional proverbs. Each includes an English reflection prompt and a link to the edition. The Chinese collection has 376 selections with commentary, some excerpts and 39 external links. The default year uses 365 distinct entries in each language. Smaller selections cycle after you have seen every entry. Shuffle year reshuffles the sequence. Changing the mix, shuffling or resetting clears daily swaps for that reader and language.
3. Tap New quote to change only the selected date. Unused entries are prioritized. Tap the quote for the source, writing prompt and Reset day. Search, shared journal text and new wallpaper exports use the current selection. Existing exports stay as they are.
4. Use + Reader for a separate calendar order. Reader names, preferences and daily swaps are saved locally for each language. Readers on the device share the journal, drawings, voice recordings and pet. Clearing local data removes preferences. Style selection and swaps work offline at no cost. External source links require a connection.

## Make a gift

1. In My pet, enter a name and choose two or three clear views of the same pet, up to 20 MB each. Avoid faces, addresses and identifiable backgrounds.
2. Use photos for free to create a local calendar. The app keeps Pip plus one custom profile. Export before replacing your pet. A configured service can sell ten AI portraits with different poses. Local floral patterns, colors, dates and quotes create 365 pages.
3. Tap, slide or hold. Pip has dedicated reactions and synthetic chimes. Custom pets have rings, particles, messages and musical tones. Adjust music and effects separately. Draw supports undo, erasing and clearing. On a large desktop, hover over the controls at the right edge.
4. Open Share, choose Phone or Desktop and create 365 wallpapers. Leave the panel open until complete and then save the ZIP. Each date has a JPEG, either 860 × 1864 or 1920 × 1080. On Android use Files to share the saved archive.
5. The year excludes journals, voice notes, drawings and orders. It includes the pet name and resized photos in free mode or illustrated portraits in paid mode. A single wallpaper can include drawing. Export text, Markdown and recordings separately before clearing data.

## Widget sync on iPhone

The widget uses its bundled calendar in the system language by default. To sync the active readings, add the App Groups capability to the app and widget targets in Xcode, select the same registered group in both, and set the project build setting READING_APP_GROUP to that identifier. Only the dates, quotations and sources are shared with the widget. WidgetKit schedules refreshes. The app and wallpaper Shortcut also work without a group.

## Platform notes

- Windows uses a separate browser profile and a local server on 127.0.0.1 port 45237. Close the app window to exit. The launcher leaves system wallpaper unchanged and installs no background service.
- Mac installs separately. It does not migrate global shortcuts or data from earlier editions.
- For native iPhone builds, open `ios/Fubao.xcodeproj`, set a unique `FUBAO_APP_ID` and choose the same signing team for the app and widget. Select your iPhone and run. The widget and wallpaper Shortcut use Pip. Custom pets are available in the app and exports.

Interaction takes place in the app. Exported system wallpapers are static.

## Build from source

Run from the source root. No npm install is needed. Builds default to the build folder. Set OUT to override with an absolute path.

```sh
node server/app.mjs
node --test tests/*.test.mjs
sh tools/installer.sh
sh tools/dmg.sh
sh tools/android.sh
sh tools/ios-package.sh
```

Use Node 24+, a POSIX shell and zip. Windows cross-compilation was tested with Go 1.27.5. The installer requires NSIS 3 with Simplified Chinese support. Apple builds require macOS, Xcode and its command-line tools. Keep the web folder alongside ios. Signing is required on a physical iPhone. Android needs JDK 17, Android platform 35 and Build Tools 35. Supply absolute JAVA_HOME, ANDROID_JAR, BT and KEYSTORE paths. Inject KS_PASS privately. Use a single-key keystore with matching key and store passwords. Keep production keys separate.

## Development

[Developer guide](docs/DEVELOPMENT.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

## HarmonyOS project

Run `sh tools/harmony.sh --prepare` from the repository root, then open `harmony` in DevEco Studio. After web changes run `node tools/source.mjs` and repeat preparation. Command-line builds use Node 24, JDK 17 and the [HarmonyOS command-line tools](https://developer.huawei.com/consumer/en/doc/HarmonyOS-Guides/ide-commandline-get/). Put ohpm and hvigorw on PATH, set DEVECO_SDK_HOME to the sdk directory and run `sh tools/harmony.sh`. If the SDK ships an older Node version, set CALENDAR_NODE to the absolute path of Node 24.

The ArkTS phone and tablet target loads its local calendar in ArkWeb. It requests microphone access upon recording and uses the system file picker and share sheet. For devices, use a unique bundle name, your own team and a [matching debug profile](https://developer.huawei.com/consumer/cn/doc/app/agc-help-add-debugprofile-0000001914423102/). Store distribution requires release signing and review. Keep signing credentials outside the repository. CI uses a SHA-256 pinned third-party mirror of the toolchain and excludes the SDK from its artifacts. Local builds can use Huawei’s official distribution.

Run `sh tools/site.sh` for the static ZIP and both .ics files. Offline caching requires HTTPS.
