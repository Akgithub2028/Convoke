// Generated from public/favicon.svg and public/icon-192.png — regenerate with
// `base64 -i public/icon-192.png` if the brand mark changes.
//
// Why this file exists: the Convex deployment serves the public HTTP surfaces
// (MCP + REST) on its own origin, and MCP clients (Claude's connector list,
// ChatGPT) brand a connector with the favicon of the ENDPOINT's origin — which
// 404'd here and fell back to Convex's own mark. Serving the Convoke icon
// from the router puts our brand on the connector, on the raw *.convex.site
// host and on the custom domain alike.

export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none" role="img" aria-label="Convoke app icon"><title>Convoke app icon</title><rect width="64" height="64" rx="11.520" fill="#5145CD"/><g transform="translate(9.600000000000001 9.600000000000001) scale(1.8666666666666665)"><path d="M4.5 2.5 H8.2 Q10 2.5 10 4.3 V7.4 L12 9.4 L9.4 12 L7.4 10 H4.3 Q2.5 10 2.5 8.2 V4.3 Q2.5 2.5 4.5 2.5 Z" transform="rotate(0 12 12)" fill="#FFFFFF"/><path d="M4.5 2.5 H8.2 Q10 2.5 10 4.3 V7.4 L12 9.4 L9.4 12 L7.4 10 H4.3 Q2.5 10 2.5 8.2 V4.3 Q2.5 2.5 4.5 2.5 Z" transform="rotate(90 12 12)" fill="#FFFFFF"/><path d="M4.5 2.5 H8.2 Q10 2.5 10 4.3 V7.4 L12 9.4 L9.4 12 L7.4 10 H4.3 Q2.5 10 2.5 8.2 V4.3 Q2.5 2.5 4.5 2.5 Z" transform="rotate(180 12 12)" fill="#FFFFFF"/><path d="M4.5 2.5 H8.2 Q10 2.5 10 4.3 V7.4 L12 9.4 L9.4 12 L7.4 10 H4.3 Q2.5 10 2.5 8.2 V4.3 Q2.5 2.5 4.5 2.5 Z" transform="rotate(270 12 12)" fill="#FFFFFF"/></g></svg>`

/** 192px PNG, base64 — decoded once at module load in convex/http.ts. */
export const FAVICON_PNG_BASE64 =
  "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" +
  "DWwT7v8BcCWOp9NXeNMAAAAASUVORK5CYII="
