// SPDX-License-Identifier: AGPL-3.0-only
import { abilityAccessCtrl, common } from '@kit.AbilityKit';
import { webview } from '@kit.ArkWeb';
import { fileIo as fs, fileUri, picker } from '@kit.CoreFileKit';
import { systemShare } from '@kit.ShareKit';
import { uniformTypeDescriptor as utd } from '@kit.ArkData';
import { util } from '@kit.ArkTS';

// Only the bundled page can run. The bridge accepts bytes, never a filesystem path.
class CalendarFiles {
  private file?: fs.File;
  private path: string = '';
  private name: string = '';
  private size: number = 0;
  private showing: boolean = false;
  private decoder: util.Base64Helper = new util.Base64Helper();
  private context: common.UIAbilityContext;
  private controller: webview.WebviewController;

  constructor(context: common.UIAbilityContext, controller: webview.WebviewController) {
    this.context = context;
    this.controller = controller;
    try {
      for (const leaf of fs.listFileSync(context.cacheDir)) {
        if (/^calendar-[0-9]+\.(jpg|part)$/.test(leaf) &&
          Date.now() - Number(leaf.split('-')[1].split('.')[0]) > 86400000) {
          fs.unlinkSync(context.cacheDir + '/' + leaf);
        }
      }
    } catch (_) {}
  }

  private notify(ok: boolean): void {
    this.showing = false;
    this.controller.runJavaScript(ok ? 'calendarResult(true)' : 'calendarResult(false)').catch(() => {});
  }

  discard(): void {
    if (this.file) {
      try { fs.closeSync(this.file); } catch (_) {}
      this.file = undefined;
      try { fs.unlinkSync(this.path); } catch (_) {}
    }
  }

  begin(name: string): boolean {
    if (this.showing || !/^[^/\\\x00-\x1F]{1,96}\.(jpg|zip|txt|md|ics|webm|m4a)$/.test(name)) return false;
    this.discard();
    this.path = this.context.cacheDir + '/calendar-' + Date.now() + (name.endsWith('.jpg') ? '.jpg' : '.part');
    try {
      this.file = fs.openSync(this.path, fs.OpenMode.READ_WRITE | fs.OpenMode.CREATE | fs.OpenMode.TRUNC);
      this.name = name;
      this.size = 0;
      return true;
    } catch (_) { return false; }
  }

  append(part: string): boolean {
    if (!this.file || part.length > 262144) return false;
    try {
      const bytes = this.decoder.decodeSync(part);
      this.size += bytes.length;
      if (this.size > 160 * 1024 * 1024 || fs.writeSync(this.file.fd, bytes.buffer) !== bytes.length) {
        this.discard();
        return false;
      }
      return true;
    } catch (_) { this.discard(); return false; }
  }

  finish(share: boolean): boolean {
    if (!this.file || !this.size || this.showing || (share && !this.name.endsWith('.jpg'))) return false;
    try { fs.closeSync(this.file); } catch (_) { this.discard(); return false; }
    this.file = undefined;
    this.showing = true;
    if (share) {
      this.sendPicture();
    } else {
      this.save();
    }
    return true;
  }

  private async save(): Promise<void> {
    let success = false;
    try {
      const options = new picker.DocumentSaveOptions();
      options.newFileNames = [this.name];
      const list = await new picker.DocumentViewPicker(this.context).save(options);
      if (list.length === 1) {
        const dest = await fs.open(list[0], fs.OpenMode.WRITE_ONLY | fs.OpenMode.TRUNC);
        try { await fs.copyFile(this.path, dest.fd); success = true; }
        finally { await fs.close(dest); }
      }
    } catch (_) {}
    finally {
      try { fs.unlinkSync(this.path); } catch (_) {}
      this.notify(success);
    }
  }

  private async sendPicture(): Promise<void> {
    try {
      const data = new systemShare.SharedData({
        utd: utd.getUniformDataTypeByFilenameExtension('.jpg', utd.UniformDataType.IMAGE),
        uri: fileUri.getUriFromPath(this.path), title: this.name
      });
      const share = new systemShare.ShareController(data);
      await share.show(this.context, { selectionMode: systemShare.SelectionMode.SINGLE });
      this.notify(true);
    } catch (_) { this.notify(false); }
  }

  link(url: string): void {
    if (/^https:\/\//i.test(url) && url.length < 4096) {
      this.context.startAbility({ action: 'ohos.want.action.viewData', uri: url }).catch(() => {});
    }
  }
}

@Entry
@Component
struct Index {
  private controller: webview.WebviewController = new webview.WebviewController();
  private ability: common.UIAbilityContext = this.getUIContext().getHostContext() as common.UIAbilityContext;
  private files: CalendarFiles = new CalendarFiles(this.ability, this.controller);

  aboutToDisappear(): void { this.files.discard(); }

  onBackPress(): boolean {
    this.controller.runJavaScript("if(document.getElementById('sheet').open){dismiss();true}else{false}")
      .then((handled: string) => {
        if (handled !== 'true') this.ability.moveAbilityToBackground();
      }).catch(() => { this.ability.moveAbilityToBackground(); });
    return true;
  }

  build() {
    Column() {
      Web({ src: $rawfile('web/index.html'), controller: this.controller })
        .width('100%').height('100%')
        .javaScriptAccess(true)
        .domStorageAccess(true)
        .fileAccess(false)
        .mixedMode(MixedMode.None)
        .javaScriptProxy({
          object: this.files, name: 'CalendarHarmony',
          methodList: ['begin', 'append', 'finish', 'discard', 'link'], controller: this.controller
        })
        .onLoadIntercept((event) => {
          if (!event) return true;
          const url = event.data.getRequestUrl();
          if (url.startsWith('resource://rawfile/web/')) return false;
          if (event.data.isMainFrame() && event.data.isRequestGesture()) this.files.link(url);
          return true;
        })
        .onPermissionRequest((event) => {
          if (!event) return;
          const req = event.request;
          const grants = req.getAccessibleResource();
          if (grants.length !== 1 || grants[0] !== 'TYPE_AUDIO_CAPTURE') {
            req.deny();
            return;
          }
          abilityAccessCtrl.createAtManager().requestPermissionsFromUser(this.ability, ['ohos.permission.MICROPHONE'])
            .then((result) => {
              if (result.authResults[0] === 0) req.grant(grants);
              else req.deny();
            }).catch(() => { req.deny(); });
        })
    }.width('100%').height('100%').backgroundColor('#FFFAF1')
  }
}
