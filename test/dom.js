// Shared jsdom setup. The library reads `window` and `document` from the
// global scope at call time, so each test can install a fresh DOM.
import { JSDOM } from 'jsdom';

export function setupDom(body = '', lang = 'en') {
  const dom = new JSDOM(`<!doctype html><html lang="${lang}"><head></head><body>${body}</body></html>`, {
    url: 'https://shop.example/',
    pretendToBeVisual: true,
  });
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  return dom;
}
