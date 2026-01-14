/**
 * Project: Web-Form Automation Delivery Engine
 * Description: 
 * スプレッドシートに定義された入力支援ルールおよびマスタデータを
 * JSON形式で配信するバックエンドAPI。
 * * Setup:
 * 1. "Data" シート: 1行目にキー、2行目に対応する値を定義
 * 2. "Settings" シート: 入力支援のルール（対象要素、ラベル等）を定義
 */

function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 対象シートの取得
  const dataSheet = ss.getSheetByName("Data");
  const settingSheet = ss.getSheetByName("Settings");
  
  // シートの存在確認
  if (!dataSheet || !settingSheet) {
    return createJsonResponse({ 
      status: "error", 
      message: "Required sheets ('Data' or 'Settings') are missing." 
    });
  }

  try {
    const result = {
      caseData: getDataAsObject(dataSheet),
      rules: getSettingsAsArray(settingSheet),
      meta: {
        version: "1.0.0",
        lastUpdated: new Date().toISOString()
      }
    };
    return createJsonResponse(result);
  } catch (e) {
    console.error(e.toString());
    return createJsonResponse({ 
      status: "error", 
      message: "Internal Server Error" 
    });
  }
}

/**
 * シートの1行目をキー、2行目を値としてオブジェクトに変換
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @return {Object}
 */
function getDataAsObject(sheet) {
  const lastColumn = sheet.getLastColumn();
  if (lastColumn === 0) return {};

  const [keys, values] = sheet.getRange(1, 1, 2, lastColumn).getValues();
  const data = {};
  keys.forEach((key, i) => {
    if (key) data[key] = values[i];
  });
  return data;
}

/**
 * 設定シートの全データをオブジェクトの配列として取得
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @return {Array}
 */
function getSettingsAsArray(sheet) {
  const range = sheet.getDataRange();
  if (range.getNumRows() < 2) return [];

  const rows = range.getValues();
  const keys = rows.shift(); // ヘッダー行を取得
  
  return rows.map(row => {
    let obj = {};
    keys.forEach((key, i) => {
      if (key) obj[key] = row[i];
    });
    return obj;
  });
}

/**
 * JSON形式でレスポンスを返却
 * @param {Object} data
 * @return {ContentService.TextOutput}
 */
function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}