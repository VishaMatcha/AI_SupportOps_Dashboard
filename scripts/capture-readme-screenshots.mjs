import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const chromePath =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const outputDir = path.resolve("docs/screenshots");
const profileDir = path.join(os.tmpdir(), "supportops-readme-chrome-profile");
const debugPort = 9333;
const viewport = { width: 1200, height: 768 };

const pages = [
  { name: "login", url: "http://localhost:3000/login", auth: false },
  { name: "dashboard", url: "http://localhost:3000/dashboard", auth: true },
  { name: "tickets", url: "http://localhost:3000/tickets", auth: true },
  { name: "upload", url: "http://localhost:3000/upload", auth: true },
  { name: "ask-ai", url: "http://localhost:3000/ask-ai", auth: true }
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const requestJson = async (url, options) => {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`${options?.method ?? "GET"} ${url} failed: ${response.status}`);
  }
  return response.json();
};

const waitForJson = async (url, attempts = 50) => {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await requestJson(url);
    } catch {
      await sleep(200);
    }
  }

  throw new Error(`Timed out waiting for ${url}`);
};

const connectCdp = async (webSocketDebuggerUrl) => {
  const socket = new WebSocket(webSocketDebuggerUrl);
  const pending = new Map();
  let nextId = 1;

  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) {
        reject(new Error(message.error.message));
      } else {
        resolve(message.result);
      }
    }
  });

  return {
    send(method, params = {}) {
      const id = nextId;
      nextId += 1;
      socket.send(JSON.stringify({ id, method, params }));
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
      });
    },
    close() {
      socket.close();
    }
  };
};

const login = async () => {
  return requestJson("http://localhost:4000/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "demo@supportops.dev",
      password: "password123"
    })
  });
};

await fs.rm(profileDir, { recursive: true, force: true });
await fs.mkdir(outputDir, { recursive: true });

const session = await login();
const chrome = spawn(chromePath, [
  "--headless=new",
  `--remote-debugging-port=${debugPort}`,
  `--user-data-dir=${profileDir}`,
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-gpu",
  `--window-size=${viewport.width},${viewport.height}`,
  "about:blank"
], {
  stdio: "ignore"
});

try {
  await waitForJson(`http://127.0.0.1:${debugPort}/json/version`);
  const target = await requestJson(`http://127.0.0.1:${debugPort}/json/new?about:blank`, {
    method: "PUT"
  });
  const cdp = await connectCdp(target.webSocketDebuggerUrl);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: false
  });

  for (const page of pages) {
    await cdp.send("Page.navigate", { url: "http://localhost:3000/login" });
    await sleep(1000);

    await cdp.send("Runtime.evaluate", {
      expression: page.auth
        ? `
          localStorage.setItem("supportops.token", ${JSON.stringify(session.token)});
          localStorage.setItem("supportops.user", ${JSON.stringify(JSON.stringify(session.user))});
        `
        : `localStorage.clear();`
    });

    await cdp.send("Page.navigate", { url: page.url });
    await sleep(page.auth ? 2500 : 1500);

    const screenshot = await cdp.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false
    });
    const filePath = path.join(outputDir, `${page.name}.png`);
    await fs.writeFile(filePath, Buffer.from(screenshot.data, "base64"));
    console.log(`Captured ${filePath}`);
  }

  cdp.close();
} finally {
  if (!chrome.killed) {
    chrome.kill("SIGKILL");
  }
  await fs.rm(profileDir, { recursive: true, force: true });
}
