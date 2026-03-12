// ============================================================
// helpers/globalTeardown.js - Runs once after all tests finish
// ============================================================
// Reads all saved result files and generates the final reports.

const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const { loadAllResults, RESULTS_DIR } = require('./index');

function isLockedPathError(error) {
  return error && (error.code === 'EBUSY' || error.code === 'EPERM');
}

function buildFallbackPath(filename) {
  const extension = path.extname(filename);
  const basename = path.basename(filename, extension);
  return path.join(RESULTS_DIR, `${basename}-${Date.now()}${extension}`);
}

function writeTextFileWithFallback(filename, content) {
  const preferredPath = path.join(RESULTS_DIR, filename);

  try {
    fs.writeFileSync(preferredPath, content, 'utf8');
    return path.basename(preferredPath);
  } catch (error) {
    if (!isLockedPathError(error)) {
      throw error;
    }

    const fallbackPath = buildFallbackPath(filename);
    fs.writeFileSync(fallbackPath, content, 'utf8');
    console.warn(`Warning: ${filename} was locked. Wrote ${path.basename(fallbackPath)} instead.`);
    return path.basename(fallbackPath);
  }
}

function writeJsonFileWithFallback(filename, value) {
  return writeTextFileWithFallback(filename, JSON.stringify(value, null, 2));
}

function buildSummary(results) {
  const total = results.length;
  const passed = results.filter((r) => r.finalResult === 'pass').length;
  const failed = total - passed;
  const matched = results.filter((r) => r.comparison === 'matched').length;
  const mismatched = total - matched;

  return {
    total,
    passed,
    failed,
    matched,
    mismatched,
    generatedAt: new Date().toISOString(),
    results,
  };
}

function writeCsvReport(results) {
  const csvHeaders = [
    'Test ID', 'Test Name', 'Role', 'Feature',
    'API Status', 'UI Status', 'Comparison', 'Final Result',
    'API Expected', 'API Observed', 'API Error',
    'UI Expected', 'UI Observed', 'UI Error',
    'API Duration (ms)', 'UI Duration (ms)', 'Executed At',
  ];

  const csvRows = results.map((r) => [
    r.id, r.name, r.role, r.feature,
    r.apiStatus, r.uiStatus, r.comparison, r.finalResult,
    r.apiExpected, r.apiObserved, r.apiError || '',
    r.uiExpected, r.uiObserved, r.uiError || '',
    r.apiDurationMs, r.uiDurationMs, r.executedAt,
  ].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));

  const csvContent = [csvHeaders.join(','), ...csvRows].join('\n');
  return writeTextFileWithFallback('comparison-report.csv', csvContent);
}

function addCellBorder(cell) {
  cell.border = {
    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  };
}

function fillForValue(type, value) {
  const palettes = {
    status: {
      pass: 'FFDCFCE7',
      fail: 'FFFEE2E2',
    },
    comparison: {
      matched: 'FFDBEAFE',
      mismatch: 'FFFFEDD5',
    },
    result: {
      pass: 'FFDCFCE7',
      review: 'FFFEF3C7',
    },
  };

  return palettes[type]?.[String(value).toLowerCase()] || null;
}

async function writeExcelReport(results, summary) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'CodeZero Parity Tests';
  workbook.created = new Date();
  workbook.modified = new Date();

  const summarySheet = workbook.addWorksheet('Summary');
  summarySheet.columns = [
    { header: 'Metric', key: 'metric', width: 24 },
    { header: 'Value', key: 'value', width: 22 },
  ];

  summarySheet.mergeCells('A1:B1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = 'Parity Test Summary';
  titleCell.font = { bold: true, size: 16, color: { argb: 'FFFFFFFF' } };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  titleCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1D4ED8' },
  };
  summarySheet.getRow(1).height = 24;

  [
    ['Generated At', summary.generatedAt],
    ['Total Tests', summary.total],
    ['Passed', summary.passed],
    ['Failed', summary.failed],
    ['Matched', summary.matched],
    ['Mismatched', summary.mismatched],
  ].forEach((values) => {
    const row = summarySheet.addRow(values);
    row.getCell(1).font = { bold: true };
    row.eachCell((cell) => {
      addCellBorder(cell);
      cell.alignment = { vertical: 'middle' };
    });
  });

  const resultsSheet = workbook.addWorksheet('Results', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  resultsSheet.columns = [
    { header: 'Test ID', key: 'id', width: 26 },
    { header: 'Test Name', key: 'name', width: 28 },
    { header: 'Role', key: 'role', width: 14 },
    { header: 'Feature', key: 'feature', width: 22 },
    { header: 'API Status', key: 'apiStatus', width: 14 },
    { header: 'UI Status', key: 'uiStatus', width: 14 },
    { header: 'Comparison', key: 'comparison', width: 14 },
    { header: 'Final Result', key: 'finalResult', width: 14 },
    { header: 'API Expected', key: 'apiExpected', width: 28 },
    { header: 'API Observed', key: 'apiObserved', width: 28 },
    { header: 'API Error', key: 'apiError', width: 32 },
    { header: 'UI Expected', key: 'uiExpected', width: 28 },
    { header: 'UI Observed', key: 'uiObserved', width: 28 },
    { header: 'UI Error', key: 'uiError', width: 32 },
    { header: 'API Duration (ms)', key: 'apiDurationMs', width: 18 },
    { header: 'UI Duration (ms)', key: 'uiDurationMs', width: 18 },
    { header: 'Executed At', key: 'executedAt', width: 24 },
  ];

  const headerRow = resultsSheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1D4ED8' },
  };
  headerRow.height = 22;

  results.forEach((result) => {
    const row = resultsSheet.addRow({
      ...result,
      apiError: result.apiError || '',
      uiError: result.uiError || '',
      executedAt: result.executedAt ? new Date(result.executedAt) : '',
    });

    row.eachCell((cell, columnNumber) => {
      addCellBorder(cell);
      cell.alignment = {
        vertical: 'middle',
        horizontal: columnNumber >= 15 && columnNumber <= 16 ? 'center' : 'left',
        wrapText: true,
      };
    });

    const apiStatusFill = fillForValue('status', row.getCell('apiStatus').value);
    const uiStatusFill = fillForValue('status', row.getCell('uiStatus').value);
    const comparisonFill = fillForValue('comparison', row.getCell('comparison').value);
    const finalResultFill = fillForValue('result', row.getCell('finalResult').value);

    if (apiStatusFill) {
      row.getCell('apiStatus').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: apiStatusFill } };
    }
    if (uiStatusFill) {
      row.getCell('uiStatus').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: uiStatusFill } };
    }
    if (comparisonFill) {
      row.getCell('comparison').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: comparisonFill } };
    }
    if (finalResultFill) {
      row.getCell('finalResult').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: finalResultFill } };
    }

    row.getCell('apiDurationMs').numFmt = '0';
    row.getCell('uiDurationMs').numFmt = '0';
    row.getCell('executedAt').numFmt = 'yyyy-mm-dd hh:mm:ss';
  });

  resultsSheet.autoFilter = {
    from: 'A1',
    to: 'Q1',
  };

  const preferredPath = path.join(RESULTS_DIR, 'comparison-report.xlsx');

  try {
    await workbook.xlsx.writeFile(preferredPath);
    return path.basename(preferredPath);
  } catch (error) {
    if (!isLockedPathError(error)) {
      throw error;
    }

    const fallbackPath = buildFallbackPath('comparison-report.xlsx');
    await workbook.xlsx.writeFile(fallbackPath);
    console.warn(`Warning: comparison-report.xlsx was locked. Wrote ${path.basename(fallbackPath)} instead.`);
    return path.basename(fallbackPath);
  }
}

function writeHtmlReport(results, summary) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>Parity Test Results</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f8fafc; padding: 24px; color: #1e293b; }
    .card { background: white; border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,.08); padding: 24px; max-width: 860px; margin: 0 auto; }
    h1 { margin-top: 0; }
    .stats { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; }
    .stat { flex: 1; min-width: 140px; background: #f1f5f9; border-radius: 8px; padding: 16px; text-align: center; }
    .stat .num { font-size: 2rem; font-weight: 700; }
    .pass { color: #16a34a; } .fail { color: #dc2626; } .match { color: #2563eb; } .mis { color: #ea580c; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #1d4ed8; color: white; padding: 8px 12px; text-align: left; }
    td { padding: 7px 12px; border-bottom: 1px solid #e2e8f0; }
    tr:hover td { background: #f8fafc; }
    .badge { padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; display: inline-block; }
    .badge-pass { background: #dcfce7; color: #15803d; }
    .badge-fail { background: #fee2e2; color: #b91c1c; }
    .badge-matched { background: #dbeafe; color: #1d4ed8; }
    .badge-mismatch { background: #ffedd5; color: #c2410c; }
  </style>
</head>
<body>
<div class="card">
  <h1>CodeZero Parity Test Results</h1>
  <p>Generated: ${new Date(summary.generatedAt).toLocaleString()}</p>
  <div class="stats">
    <div class="stat"><div class="num">${summary.total}</div><div>Total</div></div>
    <div class="stat"><div class="num pass">${summary.passed}</div><div>Passed</div></div>
    <div class="stat"><div class="num fail">${summary.failed}</div><div>Failed</div></div>
    <div class="stat"><div class="num match">${summary.matched}</div><div>Matched</div></div>
    <div class="stat"><div class="num mis">${summary.mismatched}</div><div>Mismatched</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>ID</th><th>Test Name</th><th>Role</th>
        <th>API</th><th>UI</th><th>Comparison</th><th>Result</th>
      </tr>
    </thead>
    <tbody>
      ${results.map((r) => `
      <tr>
        <td>${r.id}</td>
        <td>${r.name}</td>
        <td>${r.role}</td>
        <td><span class="badge badge-${r.apiStatus}">${r.apiStatus}</span></td>
        <td><span class="badge badge-${r.uiStatus}">${r.uiStatus}</span></td>
        <td><span class="badge badge-${r.comparison}">${r.comparison}</span></td>
        <td><span class="badge badge-${r.finalResult === 'pass' ? 'pass' : 'fail'}">${r.finalResult}</span></td>
      </tr>`).join('')}
    </tbody>
  </table>
</div>
</body>
</html>`;

  return writeTextFileWithFallback('comparison-graph.html', html);
}

function printSummary(summary) {
  console.log('\n+--------------------------------------+');
  console.log('|       PARITY TEST SUMMARY            |');
  console.log('+--------------------------------------+');
  console.log(`|  Total tests  : ${String(summary.total).padEnd(20)}|`);
  console.log(`|  Passed       : ${String(summary.passed).padEnd(20)}|`);
  console.log(`|  Failed       : ${String(summary.failed).padEnd(20)}|`);
  console.log(`|  Matched      : ${String(summary.matched).padEnd(20)}|`);
  console.log(`|  Mismatched   : ${String(summary.mismatched).padEnd(20)}|`);
  console.log('+--------------------------------------+\n');
}

async function globalTeardown() {
  console.log('\nGenerating comparison report...');

  const results = loadAllResults();
  if (results.length === 0) {
    console.log('No results found - skipping report generation.');
    return;
  }

  const summary = buildSummary(results);
  printSummary(summary);

  const csvFilename = writeCsvReport(results);
  const jsonFilename = writeJsonFileWithFallback('summary.json', summary);
  const xlsxFilename = await writeExcelReport(results, summary);
  const htmlFilename = writeHtmlReport(results, summary);

  console.log(`Reports saved to: ${RESULTS_DIR}`);
  console.log(`  - CSV  : ${csvFilename}`);
  console.log(`  - XLSX : ${xlsxFilename}`);
  console.log(`  - HTML : ${htmlFilename}`);
  console.log(`  - JSON : ${jsonFilename}\n`);
}

module.exports = globalTeardown;
