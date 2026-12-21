import { Platform } from 'react-native';
import { requestWidgetUpdate, type WidgetTaskHandler } from 'react-native-android-widget';

import { mmkv } from '../store/storage';
import { MediumWidget, SmallWidget, type WidgetData } from './NiksyWidget';

function readData(): WidgetData {
  try {
    const raw = mmkv.getString('niksy-state');
    const s = raw ? JSON.parse(raw).state : null;
    return {
      profile: s?.profile ?? null,
      slips: s?.slips ?? [],
      buddyName: s?.buddyName ?? 'Nimbi',
      entitled: Boolean(s?.entitlement?.active),
    };
  } catch {
    return { profile: null, slips: [], buddyName: 'Nimbi', entitled: false };
  }
}

function render(name: string, data: WidgetData) {
  const now = Date.now();
  return name === 'NiksyMedium' ? <MediumWidget data={data} now={now} /> : <SmallWidget data={data} now={now} />;
}

/** Runs headless when Android asks a widget to draw. */
export const widgetTaskHandler: WidgetTaskHandler = async ({ widgetInfo, widgetAction, renderWidget }) => {
  if (widgetAction === 'WIDGET_DELETED') return;
  renderWidget(render(widgetInfo.widgetName, readData()));
};

/** Call after anything the widgets show changes. */
export function refreshWidgets() {
  if (Platform.OS !== 'android') return;
  const data = readData();
  for (const name of ['NiksySmall', 'NiksyMedium']) {
    requestWidgetUpdate({ widgetName: name, renderWidget: () => render(name, data) }).catch(() => {});
  }
}
