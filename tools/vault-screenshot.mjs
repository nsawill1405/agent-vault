#!/usr/bin/env node
// Capture a URL screenshot with headless Chromium over CDP.
// Dependency-free Node 24 ESM so it runs from the read-only vault snapshot in
// task containers and on macOS natively.

import { spawn } from 'node:child_process';
import { accessSync, constants, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';

const DEFAULT_WIDTH = 1440;
const DEFAULT_HEIGHT = 900;
const DEFAULT_WAIT_MS = 500;
const DEFAULT_TIMEOUT_MS = 30000;
const DEFAULT_JPEG_QUALITY = 85;
const MAX_FULL_PAGE_HEIGHT = 16000;
const MAX_VIEWPORT_SIZE = 16000;
const CDP_POLL_INTERVAL_MS = 100;
const CHROME_STDERR_LIMIT = 4000;
const CHROME_TERMINATE_GRACE_MS = 2000;
const CDP_CALL_TIMEOUT_MS = 5000;
const PAGE_READY_TIMEOUT_MS = 5000;
const REMOVE_PROFILE_ATTEMPTS = 5;
const REMOVE_PROFILE_RETRY_MS = 100;
const DEFAULT_BROWSER_CANDIDATES = [
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

const USAGE = `Usage: node vault-screenshot.mjs <url> <out.png> [options]

Options:
  --width <px>            Viewport width (default ${DEFAULT_WIDTH})
  --height <px>           Viewport height (default ${DEFAULT_HEIGHT})
  --full-page             Capture the full page height (capped at ${MAX_FULL_PAGE_HEIGHT}px)
  --wait-for <selector>   Wait for a CSS selector before capturing
  --wait-ms <ms>          Extra wait after page load (default ${DEFAULT_WAIT_MS})
  --timeout <ms>          Overall timeout in milliseconds (default ${DEFAULT_TIMEOUT_MS})
  --jpeg-quality <1-100>  JPEG quality for .jpg/.jpeg output (default ${DEFAULT_JPEG_QUALITY})
  --help                  Show this help
`;

const READY_EXPRESSION = `(async () => {
  const pendingImages = Array.from(document.images || [])
    .filter((image) => !image.complete)
    .map((image) => new Promise((resolveImage) => {
      const finish = () => resolveImage();
      image.addEventListener('load', finish, { once: true });
      image.addEventListener('error', finish, { once: true });
      setTimeout(finish, 2000);
    }));
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const work = Promise.all([Promise.all(pendingImages), fontsReady]);
  await Promise.race([work, new Promise((resolveWait) => setTimeout(resolveWait, ${PAGE_READY_TIMEOUT_MS}))]);
  await Promise.race([
    new Promise((resolveFrame) => requestAnimationFrame(() => requestAnimationFrame(resolveFrame))),
    new Promise((resolveFrame) => setTimeout(resolveFrame, 500)),
  ]);
  return document.readyState;
})()`;

function sleep(ms) {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

function parseInteger(value, flag, minimum, maximum) {
  if (!/^\d+$/.test(value)) {
    throw new Error(`${flag} expects an integer, got ${JSON.stringify(value)}`);
  }
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < minimum || number > maximum) {
    throw new Error(`${flag} must be between ${minimum} and ${maximum}`);
  }
  return number;
}

function parseArgs(argv) {
  const options = {
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    fullPage: false,
    waitFor: null,
    waitMs: DEFAULT_WAIT_MS,
    timeoutMs: DEFAULT_TIMEOUT_MS,
    jpegQuality: DEFAULT_JPEG_QUALITY,
  };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--help' || argument === '-h') {
      return { help: true };
    }
    if (!argument.startsWith('--')) {
      positional.push(argument);
      continue;
    }
    const equalsIndex = argument.indexOf('=');
    const flag = equalsIndex >= 0 ? argument.slice(0, equalsIndex) : argument;
    const inlineValue = equalsIndex >= 0 ? argument.slice(equalsIndex + 1) : null;
    const takeValue = () => {
      if (inlineValue !== null) {
        return inlineValue;
      }
      const value = argv[index + 1];
      if (value === undefined || value.startsWith('--')) {
        throw new Error(`missing value for ${flag}`);
      }
      index += 1;
      return value;
    };
    if (flag === '--width') {
      options.width = parseInteger(takeValue(), '--width', 1, MAX_VIEWPORT_SIZE);
    } else if (flag === '--height') {
      options.height = parseInteger(takeValue(), '--height', 1, MAX_VIEWPORT_SIZE);
    } else if (flag === '--full-page') {
      if (inlineValue !== null) {
        throw new Error('--full-page takes no value');
      }
      options.fullPage = true;
    } else if (flag === '--wait-for') {
      options.waitFor = takeValue();
      if (options.waitFor.length === 0) {
        throw new Error('--wait-for must not be empty');
      }
    } else if (flag === '--wait-ms') {
      options.waitMs = parseInteger(takeValue(), '--wait-ms', 0, 300000);
    } else if (flag === '--timeout') {
      options.timeoutMs = parseInteger(takeValue(), '--timeout', 100, 600000);
    } else if (flag === '--jpeg-quality') {
      options.jpegQuality = parseInteger(takeValue(), '--jpeg-quality', 1, 100);
    } else {
      throw new Error(`unknown option ${flag}`);
    }
  }
  if (positional.length !== 2) {
    throw new Error('expected <url> and <output file>');
  }
  const [rawUrl, rawOutput] = positional;
  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new Error(`invalid URL: ${rawUrl}`);
  }
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'file:') {
    throw new Error('URL must use http:, https: or file:');
  }
  const outputPath = resolve(rawOutput);
  const extension = extname(outputPath).toLowerCase();
  if (extension !== '.png' && extension !== '.jpg' && extension !== '.jpeg') {
    throw new Error('output file must end in .png, .jpg or .jpeg');
  }
  options.url = parsedUrl.href;
  options.output = outputPath;
  options.format = extension === '.png' ? 'png' : 'jpeg';
  return options;
}

function findBrowser() {
  const override = (process.env.VAULT_CHROME_BIN ?? '').trim();
  if (override.length > 0) {
    if (!existsSync(override)) {
      throw new Error(`VAULT_CHROME_BIN does not exist: ${override}`);
    }
    accessSync(override, constants.X_OK);
    return override;
  }
  for (const candidate of DEFAULT_BROWSER_CANDIDATES) {
    if (!existsSync(candidate)) {
      continue;
    }
    try {
      accessSync(candidate, constants.X_OK);
      return candidate;
    } catch {
      continue;
    }
  }
  throw new Error('no Chromium/Chrome binary found; install chromium or set VAULT_CHROME_BIN');
}

function findFreePort() {
  return new Promise((resolvePort, rejectPort) => {
    const server = createServer();
    server.unref();
    server.on('error', rejectPort);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address !== null ? address.port : 0;
      server.close((error) => {
        if (error) {
          rejectPort(error);
        } else {
          resolvePort(port);
        }
      });
    });
  });
}

class CdpConnection {
  constructor(url, timeoutMs) {
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.socket = new WebSocket(url);
    this.opened = new Promise((resolveOpen, rejectOpen) => {
      const timer = setTimeout(() => {
        rejectOpen(new Error('timed out connecting to Chromium DevTools'));
      }, Math.max(1, timeoutMs));
      this.socket.addEventListener('open', () => {
        clearTimeout(timer);
        resolveOpen();
      }, { once: true });
      this.socket.addEventListener('error', () => {
        clearTimeout(timer);
        rejectOpen(new Error('failed to connect to Chromium DevTools'));
      }, { once: true });
    });
    this.socket.addEventListener('message', (event) => this.handleMessage(event.data));
    this.socket.addEventListener('close', () => {
      this.failPending(new Error('Chromium DevTools connection closed'));
    });
    this.socket.addEventListener('error', () => {
      this.failPending(new Error('Chromium DevTools connection error'));
    });
  }

  async open() {
    await this.opened;
  }

  handleMessage(data) {
    let message;
    try {
      const text = typeof data === 'string' ? data : Buffer.from(data).toString('utf8');
      message = JSON.parse(text);
    } catch {
      return;
    }
    if (!message || typeof message !== 'object') {
      return;
    }
    if (typeof message.id === 'number') {
      const pending = this.pending.get(message.id);
      if (!pending) {
        return;
      }
      this.pending.delete(message.id);
      clearTimeout(pending.timer);
      if (message.error) {
        const detail = message.error.message ?? 'unknown CDP error';
        pending.reject(new Error(`${pending.method} failed: ${detail}`));
      } else {
        pending.resolve(message.result ?? {});
      }
      return;
    }
    if (typeof message.method === 'string') {
      const handlers = this.listeners.get(message.method);
      if (!handlers) {
        return;
      }
      for (const handler of [...handlers]) {
        handler(message.params ?? {});
      }
    }
  }

  send(method, params = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
    if (this.socket.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error('Chromium DevTools is not connected'));
    }
    const id = this.nextId;
    this.nextId += 1;
    return new Promise((resolveCall, rejectCall) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        rejectCall(new Error(`CDP ${method} timed out`));
      }, Math.max(1, timeoutMs));
      this.pending.set(id, { resolve: resolveCall, reject: rejectCall, timer, method });
      try {
        this.socket.send(JSON.stringify({ id, method, params }));
      } catch (error) {
        clearTimeout(timer);
        this.pending.delete(id);
        rejectCall(error instanceof Error ? error : new Error(String(error)));
      }
    });
  }

  on(method, handler) {
    let handlers = this.listeners.get(method);
    if (!handlers) {
      handlers = new Set();
      this.listeners.set(method, handlers);
    }
    handlers.add(handler);
    return () => {
      handlers.delete(handler);
    };
  }

  waitForEvent(method, timeoutMs) {
    let removeListener = () => {};
    let timer = null;
    const promise = new Promise((resolveEvent, rejectEvent) => {
      timer = setTimeout(() => {
        removeListener();
        rejectEvent(new Error(`timed out waiting for ${method}`));
      }, Math.max(1, timeoutMs));
      removeListener = this.on(method, (params) => {
        clearTimeout(timer);
        removeListener();
        resolveEvent(params);
      });
    });
    return {
      promise,
      cancel: () => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        removeListener();
      },
    };
  }

  failPending(error) {
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(error);
    }
    this.pending.clear();
  }

  close() {
    this.failPending(new Error('Chromium DevTools connection closed'));
    try {
      this.socket.close();
    } catch {
      // Socket may already be closed.
    }
  }
}

function summarizeChromeStderr(stderr) {
  const lines = stderr.trim().split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) {
    return '';
  }
  return lines.slice(-2).join(' ').slice(0, 300);
}

function launchChrome(binary, port, userDataDir) {
  const args = [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-networking',
    '--disable-component-update',
    '--disable-sync',
    '--disable-default-apps',
    '--mute-audio',
    '--hide-scrollbars',
  ];
  if (process.platform === 'linux' || process.platform === 'darwin') {
    // Task containers drop ALL capabilities and set no-new-privileges, and
    // macOS tasks run inside an outer sandbox-exec profile where Chromium's
    // nested sandbox and network helper fail to start. The outer Vault sandbox
    // still confines browser file access and network use.
    args.push('--no-sandbox');
  }
  if (process.platform === 'linux') {
    args.push('--disable-dev-shm-usage', '--disable-gpu');
  }
  args.push('about:blank');
  const child = spawn(binary, args, {
    stdio: ['ignore', 'ignore', 'pipe'],
    detached: process.platform !== 'win32',
  });
  let stderr = '';
  let spawnError = null;
  child.on('error', (error) => {
    spawnError = error;
  });
  child.stderr.on('data', (chunk) => {
    if (stderr.length < CHROME_STDERR_LIMIT) {
      stderr += chunk.toString('utf8');
    }
  });
  return {
    child,
    getStderr: () => stderr,
    getSpawnError: () => spawnError,
  };
}

async function connectPageTarget(port, timeoutMs, launch) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    const spawnError = launch.getSpawnError();
    if (spawnError) {
      throw new Error(`failed to start browser: ${spawnError.message}`);
    }
    if (launch.child.exitCode !== null || launch.child.signalCode !== null) {
      const detail = summarizeChromeStderr(launch.getStderr());
      const status = launch.child.exitCode ?? launch.child.signalCode;
      throw new Error(`browser exited before DevTools was ready (${status})${detail ? `: ${detail}` : ''}`);
    }
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`, {
        signal: AbortSignal.timeout(1000),
      });
      if (response.ok) {
        const targets = await response.json();
        if (Array.isArray(targets)) {
          for (const target of targets) {
            if (target && target.type === 'page' && typeof target.webSocketDebuggerUrl === 'string') {
              return target.webSocketDebuggerUrl;
            }
          }
        }
      }
    } catch (error) {
      lastError = error;
    }
    const remaining = deadline - Date.now();
    if (remaining > 0) {
      await sleep(Math.min(CDP_POLL_INTERVAL_MS, remaining));
    }
  }
  const detail = lastError instanceof Error ? ` (${lastError.message})` : '';
  throw new Error(`browser DevTools did not become ready within ${timeoutMs} ms${detail}`);
}

async function terminateChrome(launch) {
  if (!launch || !launch.child) {
    return;
  }
  const child = launch.child;
  if (child.exitCode !== null || child.signalCode !== null) {
    return;
  }
  const signalGroup = (signal) => {
    try {
      if (process.platform !== 'win32' && child.pid) {
        process.kill(-child.pid, signal);
      } else {
        child.kill(signal);
      }
    } catch {
      try {
        child.kill(signal);
      } catch {
        // Process already exited.
      }
    }
  };
  const exited = new Promise((resolveExit) => child.once('exit', resolveExit));
  signalGroup('SIGTERM');
  await Promise.race([exited, sleep(CHROME_TERMINATE_GRACE_MS)]);
  if (child.exitCode === null && child.signalCode === null) {
    signalGroup('SIGKILL');
    await Promise.race([exited, sleep(500)]);
  }
}

async function removeUserDataDir(path) {
  for (let attempt = 0; attempt < REMOVE_PROFILE_ATTEMPTS; attempt += 1) {
    try {
      rmSync(path, { recursive: true, force: true });
      return;
    } catch (error) {
      if (attempt === REMOVE_PROFILE_ATTEMPTS - 1) {
        const detail = error instanceof Error ? error.message : String(error);
        console.error(`vault-screenshot: warning: could not remove temporary browser profile ${path}: ${detail}`);
        return;
      }
      await sleep(REMOVE_PROFILE_RETRY_MS);
    }
  }
}

async function waitForSelector(cdp, selector, remaining) {
  const expression = `Boolean(document.querySelector(${JSON.stringify(selector)}))`;
  while (true) {
    const timeoutMs = remaining(`waiting for selector ${selector}`);
    const result = await cdp.send(
      'Runtime.evaluate',
      { expression, returnByValue: true },
      Math.min(timeoutMs, CDP_CALL_TIMEOUT_MS),
    );
    if (result.exceptionDetails) {
      const description = result.exceptionDetails.exception?.description
        ?? result.exceptionDetails.text
        ?? 'invalid selector';
      throw new Error(`--wait-for selector failed: ${String(description).split('\n')[0]}`);
    }
    if (result.result && result.result.value === true) {
      return;
    }
    const left = remaining(`waiting for selector ${selector}`);
    await sleep(Math.min(CDP_POLL_INTERVAL_MS, left));
  }
}

async function waitForPageReady(cdp, remaining) {
  const timeoutMs = remaining('waiting for fonts and images');
  const result = await cdp.send(
    'Runtime.evaluate',
    { expression: READY_EXPRESSION, awaitPromise: true, returnByValue: true },
    Math.min(timeoutMs, PAGE_READY_TIMEOUT_MS + 2000),
  );
  if (result.exceptionDetails) {
    const description = result.exceptionDetails.exception?.description
      ?? result.exceptionDetails.text
      ?? 'unknown error';
    throw new Error(`page readiness check failed: ${String(description).split('\n')[0]}`);
  }
}

async function captureScreenshot(options) {
  const browserPath = findBrowser();
  mkdirSync(dirname(options.output), { recursive: true });
  const deadline = Date.now() + options.timeoutMs;
  const remaining = (action) => {
    const left = deadline - Date.now();
    if (left <= 0) {
      throw new Error(`timed out after ${options.timeoutMs} ms while ${action}`);
    }
    return left;
  };
  const port = await findFreePort();
  const userDataDir = mkdtempSync(join(tmpdir(), 'vault-screenshot-'));
  let launch = null;
  let cdp = null;
  try {
    launch = launchChrome(browserPath, port, userDataDir);
    const webSocketUrl = await connectPageTarget(port, remaining('starting Chromium'), launch);
    cdp = new CdpConnection(webSocketUrl, remaining('connecting to DevTools'));
    await cdp.open();
    await cdp.send('Page.enable', {}, remaining('enabling Page'));
    await cdp.send('Runtime.enable', {}, remaining('enabling Runtime'));
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: options.width,
      height: options.height,
      deviceScaleFactor: 1,
      mobile: false,
    }, remaining('setting the viewport'));

    const loadWaiter = cdp.waitForEvent('Page.loadEventFired', remaining('waiting for page load'));
    try {
      const navigation = await cdp.send('Page.navigate', { url: options.url }, remaining('navigating'));
      if (navigation.errorText) {
        throw new Error(`navigation failed: ${navigation.errorText}`);
      }
      await loadWaiter.promise;
    } catch (error) {
      loadWaiter.cancel();
      throw error;
    }
    loadWaiter.cancel();

    if (options.waitFor) {
      await waitForSelector(cdp, options.waitFor, remaining);
    }
    await waitForPageReady(cdp, remaining);
    if (options.waitMs > 0) {
      const left = remaining('waiting before capture');
      if (options.waitMs >= left) {
        await sleep(left);
        throw new Error(`timed out after ${options.timeoutMs} ms before capture`);
      }
      await sleep(options.waitMs);
    }

    const captureParams = { format: options.format };
    if (options.format === 'jpeg') {
      captureParams.quality = options.jpegQuality;
    }
    if (options.fullPage) {
      const metrics = await cdp.send('Page.getLayoutMetrics', {}, remaining('measuring the page'));
      const contentSize = metrics.cssContentSize ?? metrics.contentSize;
      if (!contentSize || !Number.isFinite(contentSize.width) || !Number.isFinite(contentSize.height)) {
        throw new Error('could not determine the full page size');
      }
      const clipWidth = Math.max(1, Math.ceil(contentSize.width));
      const naturalHeight = Math.max(1, Math.ceil(contentSize.height));
      const clipHeight = Math.min(naturalHeight, MAX_FULL_PAGE_HEIGHT);
      if (naturalHeight > MAX_FULL_PAGE_HEIGHT) {
        const warning = `vault-screenshot: warning: full page height ${naturalHeight}px exceeds the `
          + `${MAX_FULL_PAGE_HEIGHT}px cap; capturing ${MAX_FULL_PAGE_HEIGHT}px`;
        console.error(warning);
      }
      captureParams.captureBeyondViewport = true;
      captureParams.clip = { x: 0, y: 0, width: clipWidth, height: clipHeight, scale: 1 };
    }

    const screenshot = await cdp.send('Page.captureScreenshot', captureParams, remaining('capturing'));
    if (!screenshot || typeof screenshot.data !== 'string' || screenshot.data.length === 0) {
      throw new Error('Chromium returned no screenshot data');
    }
    const bytes = Buffer.from(screenshot.data, 'base64');
    if (bytes.length === 0) {
      throw new Error('Chromium returned an empty screenshot');
    }
    writeFileSync(options.output, bytes);
    console.log(`Screenshot saved: ${options.output} (${bytes.length} bytes)`);
  } finally {
    if (cdp) {
      cdp.close();
    }
    await terminateChrome(launch);
    await removeUserDataDir(userDataDir);
  }
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`vault-screenshot: ${detail}`);
    console.error(USAGE.trimEnd());
    process.exitCode = 1;
    return;
  }
  if (options.help) {
    process.stdout.write(USAGE);
    return;
  }
  try {
    await captureScreenshot(options);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`vault-screenshot: ${detail}`);
    process.exitCode = 1;
  }
}

await main();
