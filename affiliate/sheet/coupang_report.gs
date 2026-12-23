/**
 * 쿠팡 파트너스 실적을 이 구글 시트에 매일 쌓는다.
 *
 * 키는 코드에 적지 않는다. 프로젝트 설정 > 스크립트 속성에 두 개를 넣는다.
 *   COUPANG_ACCESS_KEY, COUPANG_SECRET_KEY
 * 그다음 "setup" 함수를 한 번 실행하면 지난 실적을 채우고 매일 자동 실행을 건다.
 *
 * 만드는 탭: 쿠팡 일별 / 쿠팡 주문 / 쿠팡 월별. 다른 탭은 건드리지 않는다.
 * 이 세 탭은 스크립트가 다시 쓰므로 손으로 적은 내용은 지워질 수 있다.
 */

var FIRST_DAY = '20261001'; // 처음 채울 때 여기서부터 받는다
var REFRESH_DAYS = 45;      // 매일 최근 며칠을 다시 받을지(나중에 생긴 취소 반영)
var MAX_SPAN = 28;          // 쿠팡은 한 번에 30일까지만 준다
var NO_CHANNEL = '(채널 없음)';
var API = '/v2/providers/affiliate_open_api/apis/openapi/v1/reports/';

var DAILY = { name: '쿠팡 일별', head: ['날짜', '채널', '클릭', '주문', '취소', '판매금액(취소 반영)', '수수료(취소 반영)'] };
var ORDERS = { name: '쿠팡 주문', head: ['날짜', '구분', '채널', '상품', '카테고리', '수량', '판매금액', '수수료율(%)', '수수료'] };
var MONTHLY = { name: '쿠팡 월별', head: ['월', '채널', '클릭', '주문', '취소', '판매금액(취소 반영)', '수수료(취소 반영)'] };

/** 처음 한 번만 실행한다. 다시 실행해도 자동 실행이 겹치지 않는다. */
function setup() {
  update_(FIRST_DAY);
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'dailyUpdate') ScriptApp.deleteTrigger(t);
  });
  // 쿠팡은 전날 실적을 아침에는 아직 주지 않아서 저녁에 받는다.
  ScriptApp.newTrigger('dailyUpdate').timeBased().everyDays(1).atHour(20).inTimezone('Asia/Seoul').create();
}

/** 자동 실행이 부르는 함수. 지금 바로 새로 받고 싶을 때 직접 실행해도 된다. */
function dailyUpdate() {
  var from = addDays_(today_(), -REFRESH_DAYS);
  update_(from < FIRST_DAY ? FIRST_DAY : from);
}

function update_(from) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var to = addDays_(today_(), -1);
    // 전부 받은 다음에 시트를 쓴다. 중간에 실패하면 시트는 그대로 남는다.
    var daily = fetch_('commission', from, to).map(function (r) {
      return [dash_(r.date), r.subId || NO_CHANNEL, r.click, r.order, r.cancel, r.gmv, r.commission];
    });
    var orders = fetch_('orders', from, to).map(function (r) { return orderRow_(r, '주문'); })
      .concat(fetch_('cancels', from, to).map(function (r) { return orderRow_(r, '취소'); }));

    var allDaily = merge_(DAILY, daily, dash_(from));
    merge_(ORDERS, orders, dash_(from));
    write_(MONTHLY, monthly_(allDaily));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function orderRow_(r, kind) {
  return [dash_(r.date), kind, r.subId || NO_CHANNEL, r.productName || '', r.categoryName || '', r.quantity, r.gmv, r.commissionRate, r.commission];
}

/** from 이후는 새로 받은 자료로 바꾸고, 그 전 자료는 그대로 둔다. */
function merge_(tab, fresh, from) {
  var sheet = SpreadsheetApp.getActive().getSheetByName(tab.name);
  var last = sheet ? sheet.getLastRow() : 0;
  var kept = last > 1 ? sheet.getRange(2, 1, last - 1, tab.head.length).getValues() : [];
  kept.forEach(function (row) { row[0] = asDay_(row[0]); });
  var rows = kept.filter(function (row) { return row[0] && row[0] < from; }).concat(fresh);
  rows.sort(function (a, b) { return a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0; });
  // 글자가 수식으로 읽히지 않게 한다. 시트에서 다시 읽은 줄도 마찬가지다.
  rows = rows.map(function (row) {
    return row.map(function (v) { return typeof v === 'string' ? v.replace(/^[=+@-]/, "'$&") : v; });
  });
  write_(tab, rows);
  return rows;
}

function monthly_(rows) {
  var sums = {};
  rows.forEach(function (r) {
    var month = r[0].slice(0, 7);
    [r[1], '전체'].forEach(function (channel) {
      var key = month + '|' + channel;
      var s = sums[key] || (sums[key] = [month, channel, 0, 0, 0, 0, 0]);
      for (var i = 2; i < 7; i++) s[i] += Number(r[i]) || 0;
    });
  });
  return Object.keys(sums).map(function (k) { return sums[k]; }).sort(function (a, b) {
    if (a[0] !== b[0]) return a[0] < b[0] ? 1 : -1;
    if (a[1] === '전체' || b[1] === '전체') return a[1] === '전체' ? -1 : 1;
    return a[1] < b[1] ? -1 : 1;
  });
}

function write_(tab, rows) {
  var book = SpreadsheetApp.getActive();
  var sheet = book.getSheetByName(tab.name) || book.insertSheet(tab.name, book.getNumSheets());
  var width = tab.head.length;
  if (sheet.getMaxRows() < rows.length + 1) sheet.insertRowsAfter(sheet.getMaxRows(), rows.length + 1 - sheet.getMaxRows());
  sheet.getRange(1, 1, 1, width).setValues([tab.head]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, sheet.getMaxRows(), 1).setNumberFormat('@'); // 날짜를 글자로 둬서 저절로 바뀌지 않게
  if (rows.length) sheet.getRange(2, 1, rows.length, width).setValues(rows);
  var extra = sheet.getLastRow() - rows.length - 1;
  if (extra > 0) sheet.getRange(rows.length + 2, 1, extra, width).clearContent();
  tab.head.forEach(function (h, i) {
    if (/^(판매금액|수수료)(\(취소 반영\))?$/.test(h)) sheet.getRange(2, i + 1, sheet.getMaxRows() - 1, 1).setNumberFormat('#,##0');
  });
}

function fetch_(report, from, to) {
  var out = [];
  for (var start = from; start <= to; start = addDays_(start, MAX_SPAN + 1)) {
    var end = addDays_(start, MAX_SPAN);
    if (end > to) end = to;
    for (var page = 0; page < 50; page++) {
      var rows = call_(report, 'startDate=' + start + '&endDate=' + end + '&page=' + page);
      if (!rows.length) break;
      out = out.concat(rows);
    }
  }
  return out;
}

function call_(report, query) {
  var props = PropertiesService.getScriptProperties();
  var access = (props.getProperty('COUPANG_ACCESS_KEY') || '').trim();
  var secret = (props.getProperty('COUPANG_SECRET_KEY') || '').trim();
  if (!access || !secret) throw new Error('스크립트 속성에 COUPANG_ACCESS_KEY와 COUPANG_SECRET_KEY를 넣어 주세요.');
  var path = API + report;
  var date = Utilities.formatDate(new Date(), 'GMT', "yyMMdd'T'HHmmss'Z'");
  var signature = Utilities.computeHmacSha256Signature(date + 'GET' + path + query, secret)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  var res = UrlFetchApp.fetch('https://api-gateway.coupang.com' + path + '?' + query, {
    method: 'get',
    headers: { Authorization: 'CEA algorithm=HmacSHA256, access-key=' + access + ', signed-date=' + date + ', signature=' + signature },
    muteHttpExceptions: true
  });
  Utilities.sleep(1000);
  var body = {};
  try { body = JSON.parse(res.getContentText()); } catch (e) { /* 아래에서 오류로 알린다 */ }
  if (res.getResponseCode() !== 200 || String(body.rCode) !== '0') {
    throw new Error('쿠팡 응답 오류 ' + res.getResponseCode() + ': ' + (body.rMessage || body.message || ''));
  }
  return body.data || [];
}

function today_() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd');
}

function addDays_(day, n) {
  var d = new Date(Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6, 8) + n));
  return d.toISOString().slice(0, 10).replace(/-/g, '');
}

function dash_(day) {
  day = String(day);
  return day.slice(0, 4) + '-' + day.slice(4, 6) + '-' + day.slice(6, 8);
}

function asDay_(value) {
  return value instanceof Date ? Utilities.formatDate(value, 'Asia/Seoul', 'yyyy-MM-dd') : String(value);
}
