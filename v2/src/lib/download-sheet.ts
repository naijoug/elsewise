import type { Locale } from './ui-i18n';

// Copy rendered text and code, never the page DOM, preferences, or script bundles.
export function sheetDocument(sheet: HTMLElement, locale: Locale) {
  const doc = document.implementation.createHTMLDocument(
    sheet.querySelector('h2')?.textContent || 'Elsewise'
  );
  doc.documentElement.lang = locale === 'en' ? 'en' : 'zh-CN';
  const charset = doc.createElement('meta');
  charset.setAttribute('charset', 'utf-8');
  const viewport = doc.createElement('meta');
  viewport.name = 'viewport';
  viewport.content = 'width=device-width, initial-scale=1';
  const style = doc.createElement('style');
  style.textContent = `
  body{font:15px/1.6 system-ui;margin:4%;color:#29221c}
  table{border-collapse:collapse;width:100%;table-layout:fixed}
  th,td{text-align:left;vertical-align:top;border:1px solid #bdaa92;padding:10px;overflow-wrap:anywhere}
  th:first-child{width:18%} pre,code{white-space:pre-wrap}code{font-size:13px}
  .mobile-language{display:none}summary{cursor:pointer;color:#953d25}
  @media screen and (max-width:700px){thead{display:none}table,tbody,tr,td,th,.mobile-language{display:block}th:first-child{width:auto}th{background:#faf6ee}}
  @media print{tr{break-inside:avoid}summary{display:none}}`;
  doc.head.prepend(charset, viewport, style);
  const copy = sheet.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('a').forEach((a) => a.replaceWith(a.textContent || ''));
  copy.querySelectorAll('details').forEach((d) => (d.open = true));
  doc.body.append(copy);
  return '<!doctype html>\n' + doc.documentElement.outerHTML;
}

export function downloadSheet(locale: Locale, ids: string[]) {
  const sheet = document.getElementById('print-sheet');
  if (!sheet) return;
  const blob = new Blob([sheetDocument(sheet, locale)], {
    type: 'text/html;charset=utf-8',
  });
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = `elsewise-${ids.join('-')}-${locale}.html`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
