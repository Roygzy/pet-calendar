// SPDX-License-Identifier: AGPL-3.0-only
import { UIAbility } from '@kit.AbilityKit';
import { window } from '@kit.ArkUI';

export default class EntryAbility extends UIAbility {
  onWindowStageCreate(stage: window.WindowStage): void {
    try {
      stage.loadContent('pages/Index').catch(() => { console.error('Calendar page unavailable'); });
    } catch (_) { console.error('Unable to start the calendar'); }
  }
}
