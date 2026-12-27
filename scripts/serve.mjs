import http from "node:http";
import fs from "node:fs";
import redirects from "../content/redirects.json" with { type: "json" };
const mime = {
  html: "text/html",
  css: "text/css",
  js: "application/javascript",
  xml: "application/xml",
  webp: "image/webp",
  txt: "text/plain",
};
export const server = http.createServer((req, res) => {
  let path = new URL(req.url, "http://localhost").pathname;
  if (!/^\/[\w./-]*$/.test(path) || path.includes(".."))
    return res.writeHead(400).end();
  if (redirects[path])
    return res.writeHead(301, { Location: redirects[path] }).end();
  if (!path.endsWith("/") && fs.existsSync("out" + path + "/index.html"))
    return res.writeHead(301, { Location: path + "/" }).end();
  let file = "out" + path + (path.endsWith("/") ? "index.html" : "");
  if (!fs.existsSync(file)) {
    file = "out/404.html";
    res.statusCode = 404;
  }
  res.setHeader(
    "Content-Type",
    mime[file.split(".").pop()] + "; charset=utf-8",
  );
  res.end(fs.readFileSync(file));
});
if (import.meta.main) server.listen(4173);
