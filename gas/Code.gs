// 個人利用向け代替案。一般公開用はOAuth方式を使うこと。
// スクリプトプロパティ LIFEHUB_TOKEN に長い合言葉を設定する。
function doPost(e) {
  const token = PropertiesService.getScriptProperties().getProperty('LIFEHUB_TOKEN');
  const body = JSON.parse(e.postData.contents || '{}');
  if (!token || body.token !== token) return json({ ok: false, error: 'unauthorized' });
  const cal = CalendarApp.getDefaultCalendar();
  if (body.action === 'list') {
    const now = new Date();
    const events = cal.getEvents(new Date(now.getTime() - 30 * 86400000), new Date(now.getTime() + 365 * 86400000));
    return json({ ok: true, events: events.slice(0, 250).map(toJson) });
  }
  if (body.action === 'create') {
    const ev = body.allDay
      ? cal.createAllDayEvent(body.title, new Date(body.date))
      : cal.createEvent(body.title, new Date(body.start), new Date(body.end));
    return json({ ok: true, event: toJson(ev) });
  }
  return json({ ok: false, error: 'unknown action' });
}
function toJson(ev) {
  return { id: ev.getId(), title: ev.getTitle(), start: ev.getStartTime().toISOString(), end: ev.getEndTime().toISOString(), allDay: ev.isAllDayEvent() };
}
function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
