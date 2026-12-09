import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

async function prerender() {
  const distDir = path.resolve(process.cwd(), "dist/client");
  const templatePath = path.join(distDir, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing built index.html at ${templatePath}`);
  }

  const baseTemplate = fs.readFileSync(templatePath, "utf8");
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });

  try {
    const { App } = await vite.ssrLoadModule("/src/App.tsx");

    // 1. Pre-render home page (/)
    const homeHtml = renderToString(React.createElement(App, { initialPage: "home" }));
    const homeDoc = baseTemplate.replace(
      "<div id=\"root\"></div>",
      `<div id="root">${homeHtml}</div>`
    );
    fs.writeFileSync(templatePath, homeDoc, "utf8");

    // 2. Pre-render /docs and /documentation
    const docsHtml = renderToString(React.createElement(App, { initialPage: "docs" }));
    let docsDoc = baseTemplate.replace(
      "<div id=\"root\"></div>",
      `<div id="root">${docsHtml}</div>`
    );

    docsDoc = docsDoc
      .replace(
        "<title>Chronos — World Clock &amp; Time API Gateway</title>",
        "<title>Chronos — Time API Gateway Documentation</title>"
      )
      .replace(
        'content="Synchronized world clock across major IANA time zones and an authoritative server-side UTC Time API Gateway on Cloudflare Workers."',
        'content="REST API documentation for Chronos Time API Gateway: GET /api/v1/time, GET /api/v1/timezone, GET /api/v1/location, and GET /api/v1/health."'
      )
      .replace(
        '<link rel="canonical" href="https://chronos.cocsher127.workers.dev/" />',
        '<link rel="canonical" href="https://chronos.cocsher127.workers.dev/docs" />'
      )
      .replace(
        '<meta property="og:title" content="Chronos — World Clock &amp; Time API Gateway" />',
        '<meta property="og:title" content="Chronos — Time API Gateway Documentation" />'
      )
      .replace(
        '<meta property="og:url" content="https://chronos.cocsher127.workers.dev/" />',
        '<meta property="og:url" content="https://chronos.cocsher127.workers.dev/docs" />'
      )
      .replace(
        '<meta name="twitter:title" content="Chronos — World Clock &amp; Time API Gateway" />',
        '<meta name="twitter:title" content="Chronos — Time API Gateway Documentation" />'
      );

    for (const routeDir of ["docs", "documentation"]) {
      const targetDir = path.join(distDir, routeDir);
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, "index.html"), docsDoc, "utf8");
    }

    console.log("Pre-rendered /, /docs, and /documentation HTML with SEO metadata.");
  } finally {
    await vite.close();
  }
}

prerender().catch((err) => {
  console.error("Failed to pre-render pages:", err);
  process.exit(1);
});
