export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}
export function inferType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) { if (!value.length) return "unknown[]"; const types = Array.from(new Set(value.map(inferType))); return (types.length === 1 ? types[0] : types.join(" | ")) + "[]"; }
  if (typeof value === "object") return "Record<string, unknown>";
  return typeof value;
}
export function jsonToTypeScript(value: unknown, rootName: string): string {
  const interfaces: string[] = [];
  const safeName = rootName.replace(/[^a-zA-Z0-9_$]/g, "") || "Root";
  const visit = (object: unknown, name: string) => {
    if (Array.isArray(object)) { if (object.length) visit(object[0], name); return; }
    if (!object || typeof object !== "object") return;
    const entries = Object.entries(object as Record<string, unknown>);
    const lines = entries.map(([key, item]) => {
      const optional = item === null ? "?" : "";
      const type = item && typeof item === "object" ? (Array.isArray(item) ? (item.length ? visitType(item[0], key) + "[]" : "unknown[]") : visitType(item, key)) : inferType(item);
      return "  " + (/^[a-zA-Z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)) + optional + ": " + type + ";";
    });
    interfaces.push("export interface " + name + " {\n" + lines.join("\n") + "\n}");
  };
  const visitType = (item: unknown, key: string): string => {
    if (Array.isArray(item)) return item.length ? visitType(item[0], key) + "[]" : "unknown[]";
    if (item && typeof item === "object") { const nested = safeName + key.replace(/[^a-zA-Z0-9]/g, "").replace(/^./, c => c.toUpperCase()); visit(item, nested); return nested; }
    return inferType(item);
  };
  visit(value, safeName);
  return interfaces.reverse().join("\n\n") || "export type " + safeName + " = " + inferType(value) + ";";
}
export function simpleDiff(left: string, right: string): { text: string; added: number; removed: number } {
  const a = left.split("\n"), b = right.split("\n"), rows: string[] = [];
  let added = 0, removed = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] === b[i]) rows.push("  " + (a[i] ?? ""));
    else { if (a[i] !== undefined) { rows.push("- " + a[i]); removed++; } if (b[i] !== undefined) { rows.push("+ " + b[i]); added++; } }
  }
  return { text: rows.join("\n"), added, removed };
}
export function formatSql(sql: string, indent: number): string {
  const keywords = ["SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "JOIN", "ON", "AND", "OR", "UNION", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "CREATE TABLE", "ALTER TABLE"];
  let result = sql.trim().replace(/\s+/g, " ");
  for (const keyword of keywords.sort((a, b) => b.length - a.length)) result = result.replace(new RegExp("\\b" + keyword.replace(/ /g, "\\s+") + "\\b", "gi"), "\n" + keyword);
  result = result.replace(/^\n/, "");
  const pad = " ".repeat(Math.max(0, Math.min(indent, 8)));
  return result.split("\n").map((line, index) => index === 0 ? line : (line.startsWith("AND ") || line.startsWith("OR ") || line.startsWith("ON ") ? pad.repeat(2) : pad) + line).join("\n");
}
export function decodeBase64Utf8(value: string): string {
  const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(binary, char => char.charCodeAt(0)));
}
export function encodeBase64Utf8(value: string): string {
  const bytes = new TextEncoder().encode(value); let binary = "";
  bytes.forEach(byte => binary += String.fromCharCode(byte));
  return btoa(binary);
}
export function csvToRows(csv: string, delimiter = ","): string[][] {
  const rows: string[][] = []; let row: string[] = [], field = "", quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (char === '"' && quoted && csv[i + 1] === '"') { field += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === delimiter && !quoted) { row.push(field); field = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) { if (char === "\r" && csv[i + 1] === "\n") i++; row.push(field); rows.push(row); row = []; field = ""; }
    else field += char;
  }
  row.push(field); if (row.some(cell => cell.length) || !rows.length) rows.push(row);
  return rows;
}
export function rowsToCsv(rows: unknown[][]): string {
  return rows.map(row => row.map(value => { const text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value); return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text; }).join(",")).join("\r\n");
}
export function parseSimpleYaml(source: string): unknown {
  const lines = source.split("\n").filter(line => line.trim() && !line.trim().startsWith("#"));
  const root: Record<string, unknown> = {}; const stack: Array<{ indent: number; value: Record<string, unknown> }> = [{ indent: -1, value: root }];
  const scalar = (raw: string): unknown => { const value = raw.trim(); if (value === "true") return true; if (value === "false") return false; if (value === "null" || value === "~") return null; if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value); if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) return value.slice(1, -1); if (value.startsWith("[") || value.startsWith("{")) { try { return JSON.parse(value); } catch { return value; } } return value; };
  for (const line of lines) {
    const indent = line.length - line.trimStart().length; const match = line.trim().match(/^([^:]+):(?:\s*(.*))?$/);
    if (!match) throw new Error("Unsupported YAML syntax near: " + line.trim());
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const key = match[1].trim().replace(/^['"]|['"]$/g, ""), raw = match[2] ?? "";
    if (!raw) { const child: Record<string, unknown> = {}; stack[stack.length - 1].value[key] = child; stack.push({ indent, value: child }); }
    else stack[stack.length - 1].value[key] = scalar(raw);
  }
  return root;
}
export function toSimpleYaml(value: unknown, depth = 0): string {
  const pad = "  ".repeat(depth);
  if (Array.isArray(value)) return value.map(item => pad + "- " + (item && typeof item === "object" ? "\n" + toSimpleYaml(item, depth + 1) : yamlScalar(item))).join("\n");
  if (value && typeof value === "object") return Object.entries(value as Record<string, unknown>).map(([key, item]) => { const safeKey = /^[\w-]+$/.test(key) ? key : JSON.stringify(key); return item && typeof item === "object" ? pad + safeKey + ":\n" + toSimpleYaml(item, depth + 1) : pad + safeKey + ": " + yamlScalar(item); }).join("\n");
  return pad + yamlScalar(value);
}
function yamlScalar(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string") return value === "" || /[:#\n]|^\s|\s$/.test(value) ? JSON.stringify(value) : value;
  return String(value);
}
export function htmlToMarkdown(source: string): string {
  const doc = new DOMParser().parseFromString(source, "text/html");
  const convert = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? "").replace(/\s+/g, " ");
    if (!(node instanceof HTMLElement)) return "";
    const children = Array.from(node.childNodes).map(convert).join(""); const tag = node.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag)) return "\n" + "#".repeat(Number(tag[1])) + " " + children.trim() + "\n\n";
    if (tag === "p" || tag === "div" || tag === "section") return children.trim() + "\n\n";
    if (tag === "br") return "\n";
    if (tag === "strong" || tag === "b") return "**" + children.trim() + "**";
    if (tag === "em" || tag === "i") return "*" + children.trim() + "*";
    if (tag === "code") return String.fromCharCode(96) + children + String.fromCharCode(96);
    if (tag === "pre") return "\n\n~~~\n" + node.textContent + "\n~~~\n\n";
    if (tag === "a") return "[" + children.trim() + "](" + (node.getAttribute("href") ?? "") + ")";
    if (tag === "img") return "![" + (node.getAttribute("alt") ?? "") + "](" + (node.getAttribute("src") ?? "") + ")";
    if (tag === "li") return "- " + children.trim() + "\n";
    if (tag === "ul" || tag === "ol") return "\n" + children + "\n";
    if (tag === "blockquote") return children.split("\n").map(line => "> " + line).join("\n") + "\n";
    if (tag === "tr") return "| " + Array.from(node.children).map(child => child.textContent?.trim() ?? "").join(" | ") + " |\n";
    return children;
  };
  return Array.from(doc.body.childNodes).map(convert).join("").replace(/\n{3,}/g, "\n\n").trim();
}
export function markdownPreview(source: string): string {
  let html = escapeHtml(source);
  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>").replace(/^## (.+)$/gm, "<h2>$1</h2>").replace(/^# (.+)$/gm, "<h1>$1</h1>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>").replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>");
  html = html.replace(/^> (.+)$/gm, "<blockquote>$1</blockquote>");
  html = html.replace(/(?:^|\n)([-*] [^\n]+(?:\n[-*] [^\n]+)*)/g, match => "<ul>" + match.trim().split("\n").map(line => "<li>" + line.slice(2) + "</li>").join("") + "</ul>");
  return html.split("\n\n").map(block => /^<(h[1-6]|ul|blockquote)/.test(block.trim()) ? block : "<p>" + block.replace(/\n/g, "<br />") + "</p>").join("");
}
export function hexToRgb(value: string): [number, number, number] {
  let hex = value.replace("#", "").trim();
  if (/^[0-9a-f]{3}$/i.test(hex)) hex = hex.split("").map(char => char + char).join("");
  if (!/^[0-9a-f]{6}$/i.test(hex)) throw new Error("Enter a valid 3- or 6-digit HEX color.");
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
}
export function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map(value => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0")).join("").toUpperCase();
}
export function luminance(rgb: [number, number, number]): number {
  const channels = rgb.map(value => value / 255).map(value => value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
