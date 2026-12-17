// Paste into the Apps Script project opened from the destination Google Sheet.
// Run setup once as the spreadsheet owner, then deploy as a Web app.
const TAB = 'Travel Preferences';
const HEADERS = ['Submitted at','Submission ID','Nickname','Date','Plan','Place / food','Rating (1-5)','Daily notes'];
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Open Apps Script from the destination spreadsheet.');
  PropertiesService.getScriptProperties().setProperty('DESTINATION_ID',ss.getId());
  const sheet = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
  if (!sheet.getLastRow()) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
}
function safeText(value,max) {
  const s=String(value == null ? '' : value).slice(0,max);
  return /^[\s]*[=+\-@]/.test(s) ? "'"+s : s;
}
function response(message,ko) {
  return HtmlService.createHtmlOutput('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Taiwan Travel Preferences</title></head><body style="font:18px system-ui;background:#f5f1e8;color:#243c39;padding:30px"><h1>'+message+'</h1><p>'+ko+'</p><p>You may close this tab.</p></body></html>');
}
function doGet() { return response('Travel preferences receiver','여행 취향 제출 서비스'); }
function doPost(e) {
  let lock;
  try {
    const raw=e.parameter.payload;
    if (!raw || raw.length>30000) throw new Error('Invalid payload');
    const p=JSON.parse(raw);
    if(!Array.isArray(p.days)||p.days.length>4) throw new Error('Invalid days');
    const stamp=new Date(), id=Utilities.getUuid(), name=safeText(p.name,60), rows=[];
    const dates={'01':'2026-12-19','02':'2026-12-20','03':'2026-12-21','04':'2026-12-22'};
    const seen=new Set();
    for(const d of p.days){
      if(!dates[d.day]||seen.has(d.day))throw new Error('Invalid date');
      seen.add(d.day);
      const plan=['A','B'].includes(d.plan)?d.plan:'', notes=safeText(d.notes,2000);
      if(!Array.isArray(d.ratings)||d.ratings.length>40)throw new Error('Invalid ratings');
      for(const r of d.ratings){
        if(!Number.isInteger(r.rating)||r.rating<1||r.rating>5||typeof r.item!=='string')throw new Error('Invalid rating');
        rows.push([stamp,id,name,dates[d.day],plan,safeText(r.item,120),r.rating,notes]);
      }
      if(!d.ratings.length&&(plan||notes))rows.push([stamp,id,name,dates[d.day],plan,'','',notes]);
    }
    if(!rows.length||rows.length>80)throw new Error('No valid preferences');
    const dest=PropertiesService.getScriptProperties().getProperty('DESTINATION_ID');
    if(!dest)throw new Error('Run setup first');
    lock=LockService.getScriptLock();lock.waitLock(10000);
    const sheet=SpreadsheetApp.openById(dest).getSheetByName(TAB);
    if(!sheet)throw new Error('Response tab not found');
    sheet.getRange(sheet.getLastRow()+1,1,rows.length,HEADERS.length).setValues(rows);
    SpreadsheetApp.flush();
    return response('Preferences saved. Thank you!','저장되었습니다. 감사합니다!');
  }catch(error){
    console.error(error);
    return response('Not saved. Please use Copy preferences and share via KakaoTalk.','저장되지 않았습니다. 복사 후 카카오톡으로 공유해 주세요.');
  }finally{if(lock&&lock.hasLock())lock.releaseLock();}
}
