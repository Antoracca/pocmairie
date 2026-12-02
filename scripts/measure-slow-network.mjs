import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const port = 9223;
const origin = 'http://127.0.0.1:4321';
const profileDir = resolve('.astro', `perf-chrome-${Date.now()}`);
mkdirSync(profileDir, { recursive: true });

const profiles = [
  { name: '3G lente', latency: 400, downKbps: 400, upKbps: 400 },
  { name: '2G', latency: 800, downKbps: 250, upKbps: 50 },
];

const pages = [
  ['Accueil', '/'],
  ['Démarches', '/services'],
  ['Fiche démarche', '/services/copie-integrale-acte-naissance'],
  ['Formulaire', '/demarche/copie-integrale-acte-naissance'],
  ['Suivi', '/suivi'],
  ['Carte', '/carte'],
  ['La Mairie', '/mairie'],
  ['Connexion', '/connexion'],
];

const chrome = spawn(chromePath, [
  '--headless=new',
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profileDir}`,
  'about:blank',
], { stdio: 'ignore' });

const delay = (ms) => new Promise((resolveDelay) => setTimeout(resolveDelay, ms));

async function waitForChrome() {
  for (let i = 0; i < 50; i += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) return;
    } catch {}
    await delay(200);
  }
  throw new Error('Chrome DevTools ne répond pas');
}

class Cdp {
  constructor(url) {
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.ws = new WebSocket(url);
  }

  async open() {
    await new Promise((resolveOpen, reject) => {
      this.ws.addEventListener('open', resolveOpen, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const waiter = this.pending.get(message.id);
        if (!waiter) return;
        this.pending.delete(message.id);
        if (message.error) waiter.reject(new Error(message.error.message));
        else waiter.resolve(message.result);
        return;
      }
      const callbacks = this.listeners.get(message.method) ?? [];
      callbacks.forEach((callback) => callback(message.params));
    });
  }

  command(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolveCommand, reject) => {
      this.pending.set(id, { resolve: resolveCommand, reject });
    });
  }

  on(method, callback) {
    const callbacks = this.listeners.get(method) ?? [];
    callbacks.push(callback);
    this.listeners.set(method, callbacks);
  }

  once(method, timeoutMs = 120000) {
    return new Promise((resolveEvent, reject) => {
      const timer = setTimeout(() => reject(new Error(`${method}: délai dépassé`)), timeoutMs);
      this.on(method, (params) => {
        clearTimeout(timer);
        resolveEvent(params);
      });
    });
  }

  close() {
    this.ws.close();
  }
}

async function measure(profile, label, path) {
  const created = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then((r) => r.json());
  const cdp = new Cdp(created.webSocketDebuggerUrl);
  await cdp.open();

  let transfer = 0;
  const largest = [];
  const ignored = new Set();
  const requests = new Map();
  cdp.on('Network.requestWillBeSent', ({ requestId, request, type }) => {
    if (type === 'WebSocket' || request.url.includes('/@vite/client')) ignored.add(requestId);
    requests.set(requestId, { url: request.url, type });
  });
  cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    if (ignored.has(requestId)) return;
    transfer += encodedDataLength;
    const request = requests.get(requestId);
    if (request && encodedDataLength > 0) largest.push({ url: request.url, bytes: encodedDataLength, type: request.type });
  });

  await Promise.all([
    cdp.command('Page.enable'),
    cdp.command('Network.enable'),
    cdp.command('Runtime.enable'),
    cdp.command('Performance.enable'),
  ]);
  await cdp.command('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.command('Network.setBypassServiceWorker', { bypass: true });
  await cdp.command('Network.emulateNetworkConditions', {
    offline: false,
    latency: profile.latency,
    downloadThroughput: profile.downKbps * 1024 / 8,
    uploadThroughput: profile.upKbps * 1024 / 8,
    connectionType: profile.name.startsWith('2G') ? 'cellular2g' : 'cellular3g',
  });
  await cdp.command('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      window.__slowPerf = { lcp: 0, cls: 0 };
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) window.__slowPerf.lcp = last.renderTime || last.loadTime || last.startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__slowPerf.cls += entry.value;
      }).observe({ type: 'layout-shift', buffered: true });
    `,
  });

  const loaded = cdp.once('Page.loadEventFired');
  const started = performance.now();
  await cdp.command('Page.navigate', { url: origin + path });
  await loaded;
  await delay(2500);
  const wall = performance.now() - started;

  const evaluated = await cdp.command('Runtime.evaluate', {
    expression: `(() => {
      const n = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      return {
        ttfb: n?.responseStart || 0,
        dom: n?.domContentLoadedEventEnd || 0,
        load: n?.loadEventEnd || 0,
        fcp: fcp?.startTime || 0,
        lcp: window.__slowPerf?.lcp || 0,
        cls: window.__slowPerf?.cls || 0,
        resources: performance.getEntriesByType('resource').length,
      };
    })()`,
    returnByValue: true,
  });
  const data = evaluated.result.value;
  data.wall = wall;
  data.transfer = transfer;
  data.largest = largest.sort((a, b) => b.bytes - a.bytes).slice(0, 3).map((item) => ({
    file: new URL(item.url).pathname,
    kb: Math.round(item.bytes / 1024),
  }));
  cdp.close();
  await fetch(`http://127.0.0.1:${port}/json/close/${created.id}`);
  console.log(JSON.stringify({ profile: profile.name, label, path, ...data }));
  return data;
}

const results = [];
try {
  await waitForChrome();
  for (const profile of profiles) {
    for (const [label, path] of pages) {
      try {
        results.push({ profile: profile.name, label, path, ...(await measure(profile, label, path)) });
      } catch (error) {
        console.log(JSON.stringify({ profile: profile.name, label, path, error: error.message }));
      }
    }
  }
  console.log(`RESULTS=${JSON.stringify(results)}`);
} finally {
  chrome.kill();
}
