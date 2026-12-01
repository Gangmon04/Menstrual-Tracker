import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { countLabel, fmtLong, todayISO } from './dates';
import { createTranslator, LANGUAGES } from './i18n';

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildReportHtml({ data, info, options, lang = 'en' }) {
  const t = createTranslator(lang);
  const dict = LANGUAGES[lang] || LANGUAGES.en;
  const monthsShort = dict.monthsShort;
  const dayWord = t('common.day');
  const daysWord = t('common.days');
  const today = todayISO();

  const periods = Array.isArray(data.periods) ? data.periods : [];
  let sectionsHtml = '';

  if (options.includeStats) {
    const regText = info.empty
      ? '—'
      : `${info.isRegular ? t('quickFacts.regular') : t('quickFacts.varies')} (${info.regRangeNumbers.lo}–${info.regRangeNumbers.hi} ${daysWord})`;
    sectionsHtml += `
      <section>
        <h2>${esc(t('reports.includeStats'))}</h2>
        <div class="grid">
          <div class="stat"><div class="label">${esc(t('insights.stats.avgCycle'))}</div><div class="val">${info.bars.length ? `${info.histAvg} ${esc(daysWord)}` : esc(t('insights.stats.noCyclesYet'))}</div></div>
          <div class="stat"><div class="label">${esc(t('insights.stats.avgPeriod'))}</div><div class="val">${periods.length ? `${info.avgPeriodLen} ${esc(daysWord)}` : '—'}</div></div>
          <div class="stat"><div class="label">${esc(t('insights.stats.shortestCycle'))}</div><div class="val">${info.shortestCycle ? `${info.shortestCycle} ${esc(daysWord)}` : '—'}</div></div>
          <div class="stat"><div class="label">${esc(t('insights.stats.longestCycle'))}</div><div class="val">${info.longestCycle ? `${info.longestCycle} ${esc(daysWord)}` : '—'}</div></div>
        </div>
        <p class="meta"><strong>${esc(t('insights.stats.regularity'))}:</strong> ${esc(regText)}</p>
        ${!info.empty ? `<p class="meta"><strong>${esc(t('phasesCard.expectedPeriod'))} (${esc(t('common.estimate'))}):</strong> ${esc(fmtLong(info.nextISO, monthsShort))}</p>` : ''}
      </section>
    `;
  }

  if (options.includePeriods) {
    const rows = info.history.map((h) => `
      <tr>
        <td>${esc(fmtLong(h.start, monthsShort))}</td>
        <td>${esc(fmtLong(h.end, monthsShort))}</td>
        <td>${esc(countLabel(h.start, h.end, dayWord, daysWord))}</td>
        <td>${h.cycleDays ? `${h.cycleDays} ${esc(daysWord)}` : '—'}</td>
      </tr>
    `).join('');

    sectionsHtml += `
      <section>
        <h2>${esc(t('reports.includePeriods'))}</h2>
        ${periods.length ? `
          <table>
            <thead>
              <tr>
                <th>${esc(t('dateEntry.startDate'))}</th>
                <th>${esc(t('dateEntry.endDate'))}</th>
                <th>${esc(t('insights.stats.avgPeriod'))}</th>
                <th>${esc(t('insights.stats.avgCycle'))}</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        ` : `<p class="empty">${esc(t('common.none'))}</p>`}
      </section>
    `;
  }

  return `<!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8" />
      <title>${esc(t('reports.reportTitle'))}</title>
      <style>
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #2B2024; padding: 28px; line-height: 1.45; background: #FFFFFF; }
        header { border-bottom: 2px solid #F3CCD6; padding-bottom: 14px; margin-bottom: 20px; }
        h1 { color: #8E2D47; font-size: 24px; margin: 0 0 6px; }
        .sub { color: #6B5B61; font-size: 13px; margin: 0; }
        section { margin-bottom: 22px; page-break-inside: avoid; }
        h2 { color: #8E2D47; font-size: 16px; border-left: 4px solid #B4415E; padding-left: 10px; margin: 0 0 10px; }
        .grid { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 10px; }
        .stat { flex: 1 1 130px; background: #FBF6F3; border: 1px solid #EFE1DC; border-radius: 10px; padding: 10px 12px; }
        .stat .label { font-size: 11px; color: #6B5B61; }
        .stat .val { font-size: 16px; font-weight: 700; color: #2B2024; margin-top: 2px; }
        .meta { font-size: 13px; color: #2B2024; margin: 4px 0 10px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #EFE1DC; padding: 7px 9px; text-align: left; vertical-align: top; }
        th { background: #FBEAEE; color: #8E2D47; font-weight: 600; }
        .empty { color: #6B5B61; font-size: 13px; font-style: italic; }
        footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #EFE1DC; font-size: 11px; color: #6B5B61; }
      </style>
    </head>
    <body>
      <header>
        <h1>${esc(t('reports.reportTitle'))}</h1>
        <p class="sub">${esc(t('reports.generatedOn', { date: fmtLong(today, monthsShort) }))}</p>
      </header>
      ${sectionsHtml}
      <footer>${esc(t('reports.disclaimer'))}</footer>
    </body>
  </html>`;
}

// On web, expo-print calls window.print() on the app page itself, ignoring the html option.
// Print the generated HTML inside a hidden iframe so the browser prints the exact report.
function printHtmlOnWeb(html) {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('Document unavailable'));
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.setAttribute('aria-hidden', 'true');

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 500);
    };

    iframe.onload = () => {
      try {
        const win = iframe.contentWindow;
        if (!win) {
          cleanup();
          reject(new Error('Print frame unavailable'));
          return;
        }
        win.onafterprint = cleanup;
        win.focus();
        win.print();
        setTimeout(cleanup, 60000);
        resolve();
      } catch (err) {
        cleanup();
        reject(err);
      }
    };

    if ('srcdoc' in iframe) {
      iframe.srcdoc = html;
      document.body.appendChild(iframe);
    } else {
      document.body.appendChild(iframe);
      const doc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document);
      if (doc) {
        doc.open();
        doc.write(html);
        doc.close();
      }
    }
  });
}

export async function generateAndSharePdfReport({ data, info, options, lang = 'en' }) {
  const html = buildReportHtml({ data, info, options, lang });
  if (Platform.OS === 'web') {
    await printHtmlOnWeb(html);
    return { ok: true, web: true };
  }
  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: createTranslator(lang)('reports.reportTitle'),
    });
  } else {
    await Print.printAsync({ html });
  }
  return { ok: true, uri };
}
