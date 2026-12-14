// Runs in YouTube's own page context ("world": "MAIN") at document_start, so the
// hooks below are in place before any YouTube code runs.
(() => {
  'use strict';

  // Parameters YouTube adds to share links to tie the sharer to whoever clicks.
  const TRACKING = [
    (p) => p.has('si') && (p.delete('si'), true),
    (p) => p.get('feature') === 'shared' && (p.delete('feature'), true),
  ];

  const YT_HOST = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i;
  const URL_IN_TEXT = /https?:\/\/[^\s<>"'`]+/gi;
  const TRAILING_PUNCT = /[.,;:!?)\]}]+$/;

  function cleanUrl(raw) {
    let url;
    try {
      url = new URL(raw);
    } catch {
      return raw;
    }
    if (!YT_HOST.test(url.hostname)) return raw;
    const changed = TRACKING.map((strip) => strip(url.searchParams)).some(Boolean);
    return changed ? url.href : raw;
  }

  function cleanText(text) {
    if (typeof text !== 'string' || !/[?&](si|feature)=/.test(text)) return text;
    return text.replace(URL_IN_TEXT, (match) => {
      // Leave sentence punctuation like "...?si=abc)." outside the URL.
      const tail = (match.match(TRAILING_PUNCT) || [''])[0];
      return cleanUrl(match.slice(0, match.length - tail.length)) + tail;
    });
  }

  if (typeof document === 'undefined') {
    module.exports = { cleanUrl, cleanText }; // loaded by the Node tests
    return;
  }

  // 1. Async Clipboard API: the player's "Copy link" and similar menu items.
  const origWriteText = Clipboard.prototype.writeText;
  Clipboard.prototype.writeText = function writeText(text) {
    return origWriteText.call(this, cleanText(text));
  };

  // 2. Copy events: the share dialog's "Copy" button (document.execCommand('copy')
  //    on the selected link box) and plain Ctrl/Cmd+C on a selected link.
  function selectedText(event) {
    // The copy event fires at the text box being copied from, or at the element
    // where a page selection starts. Text boxes keep their own selection.
    const el = event.composedPath()[0];
    if (el && (el.nodeName === 'INPUT' || el.nodeName === 'TEXTAREA') && el.selectionStart != null) {
      return el.value.slice(el.selectionStart, el.selectionEnd);
    }
    return String(document.getSelection() || '');
  }

  document.addEventListener(
    'copy',
    (event) => {
      const text = selectedText(event);
      const cleaned = cleanText(text);
      if (!text || cleaned === text || !event.clipboardData) return;
      event.clipboardData.setData('text/plain', cleaned);
      event.preventDefault();
    },
    true,
  );

  // 3. Cosmetic: show the clean link in the share dialog's text box too.
  const valueProp = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  Object.defineProperty(HTMLInputElement.prototype, 'value', {
    ...valueProp,
    set(v) {
      valueProp.set.call(this, this.id === 'share-url' ? cleanText(v) : v);
    },
  });
})();
