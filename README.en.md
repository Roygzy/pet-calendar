# Pet Calendar 2027 · Community Edition

[中文](README.md) · [Service and costs](SERVICE.md) · [Credits and licensing](NOTICE.md) · [贡献 / Contribute](CONTRIBUTING.md) · [隐私 / Privacy](PRIVACY.md) · [安全 / Security](SECURITY.md)

Make a year of wallpapers from photos of a pet you love. Pick a reading style, draw on the illustration or record a memory. Share all 365 images as a ZIP. The community edition ships with Pip, a procedurally illustrated puppy, and original synthesized sounds. Local photo mode needs no account or API key.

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


Version 2.2.0 includes 365 procedurally drawn illustrations of Pip and independent Chinese and English reading collections. Use More to change languages. The year follows the month and day on your device. On leap day it displays February 28. Choose Today to resume automatic date changes after browsing.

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

## Platforms and builds

| Platform | Usage |
| --- | --- |
| Windows x64 | Build, extract and launch PetCalendar-2027.exe. An installed Edge or Chrome opens a dedicated app window and profile. The launcher serves embedded files on 127.0.0.1 port 45237. Close the window to quit. |
| Android 9+ | Build an APK using your own signing key. Use an up-to-date WebView. Grant microphone access for recording. |
| macOS 14+ | Universal, locally signed, unnotarized build. Use Command-D for desktop or window mode and Command-Q to quit. This independent app does not migrate the old global shortcuts or data. |
| iOS 17+ | Open ios/Fubao.xcodeproj. Set FUBAO_APP_ID and your signing team for both app and widget. The simulator package only runs on a simulator. Widgets and the wallpaper Shortcut use Pip. After the app opens, the Shortcut uses the selected readings. Custom pets are available in the app and exports. |
| Web | Run the Node service locally, then open [the calendar](http://127.0.0.1:8788/). |

Interaction takes place in the app. Exported system wallpapers are static. No wallpaper changes or system background services are installed by the Windows launcher.

Run from the source root. No npm install is needed. Builds default to the build folder. Set OUT to override with an absolute path.

```sh
node server/app.mjs
node --test tests/*.test.mjs
sh tools/windows.sh
sh tools/mac.sh
sh tools/android.sh
xcodebuild -project ios/Fubao.xcodeproj -scheme Fubao -configuration Release -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build
```

Use Node 24+, a POSIX shell and zip. Windows cross-compilation was tested with Go 1.27.5. Apple builds require Xcode and its command-line tools. Keep the web folder alongside ios. Signing is required on a physical iPhone. Android needs JDK 17, Android platform 35 and Build Tools 35. Supply absolute JAVA_HOME, ANDROID_JAR, BT and KEYSTORE paths. Inject KS_PASS privately. Use a single-key keystore with matching key and store passwords. Keep production keys separate.

## Development

[Developer guide](docs/DEVELOPMENT.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)
