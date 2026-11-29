import { useRef, useState } from "react";
import { ArrowDownToLine, Check, Copy, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import type { ToolDefinition } from "../../features/tools/tools";
import {
  csvToRows, rowsToCsv, decodeBase64Utf8, encodeBase64Utf8, escapeHtml,
  formatSql, hexToRgb, htmlToMarkdown, jsonToTypeScript, luminance,
  markdownPreview, parseSimpleYaml, rgbToHex, simpleDiff, toSimpleYaml,
} from "../../lib/tools/tool-operations";

type Props = { tool: ToolDefinition };
type QRCodeConstructor = new (element: HTMLElement, options: { text: string; width: number; height: number; correctLevel?: number }) => unknown;
declare global { interface Window { QRCode?: QRCodeConstructor & { CorrectLevel?: { L: number; M: number; Q: number; H: number } }; } }

function loadQrLibrary(): Promise<void> {
  if (typeof window !== "undefined" && window.QRCode) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-strix-qr="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("QR library could not be loaded. Check your connection and retry.")), { once: true });
      if (window.QRCode) resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
    script.async = true;
    script.dataset.strixQr = "true";
    script.onload = () => window.QRCode ? resolve() : reject(new Error("QR library loaded but is unavailable."));
    script.onerror = () => reject(new Error("QR library could not be loaded. Check your connection and retry."));
    document.head.appendChild(script);
  });
}

function classNames(...values: Array<string | false | undefined>) { return values.filter(Boolean).join(" "); }

export default function ToolWorkspace({ tool }: Props) {
  const [input, setInput] = useState("");
  const [secondary, setSecondary] = useState("");
  const [mode, setMode] = useState(() => ({ base64: "encode", timestamp: "to-date", sql: "format", url: "encode", color: "convert", sitemap: "generate", jsoncsv: "json-to-csv", xml: "format", yaml: "yaml-to-json", gradient: "linear", password: "password" }[tool.operation] || "format"));
  const [option, setOption] = useState(() => tool.operation === "timestamp" ? "seconds" : tool.operation === "regex" ? "g" : tool.operation === "image" ? "jpeg" : "2");
  const [fieldA, setFieldA] = useState(tool.operation === "saas" ? "100" : tool.operation === "shadow" || tool.operation === "image" ? "" : "#F7931E");
  const [fieldB, setFieldB] = useState(tool.operation === "saas" ? "49" : tool.operation === "shadow" || tool.operation === "image" ? "" : "#2A1E17");
  const [fieldC, setFieldC] = useState(tool.operation === "saas" ? "10" : tool.operation === "shadow" ? "16" : tool.operation === "image" ? "80" : "135");
  const [fieldD, setFieldD] = useState(tool.operation === "saas" ? "3" : "0");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageResult, setImageResult] = useState("");
  const [imageName, setImageName] = useState("strix-tool-output");
  const qrRef = useRef<HTMLDivElement>(null);
  const [qrReady, setQrReady] = useState(false);

  const setSample = () => {
    const samples: Record<string,string> = {
      json: '{\n  "name": "Strix",\n  "active": true,\n  "services": ["web", "mobile"]\n}',
      typescript: '{"id":1,"name":"Strix","active":true,"profile":{"city":"Pune"}}',
      diff: "Build the right system\nBefore writing software",
      regex: "contact: team@strix.website\nphone: +91 84213 34187",
      jwt: "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJzdHJpeCIsImV4cCI6NDA3MDkwODgwMH0.",
      base64: "Strix Engineering Studio",
      uuid: "",
      timestamp: "1735689600",
      sql: "select id, name, created_at from users where active = true and role = 'admin' order by created_at desc;",
      url: "https://strix.website/tools/?source=developer tools&ref=home",
      color: "#F7931E",
      meta: '{"title":"Strix Engineering Studio","description":"Architecture-first product engineering.","url":"https://strix.website/","image":"https://strix.website/og.png","type":"website"}',
      sitemap: "https://strix.website/\nhttps://strix.website/about/\nhttps://strix.website/tools/",
      jsoncsv: '[{"name":"Strix","type":"Studio"},{"name":"Hugged","type":"Product"}]',
      xml: '<?xml version="1.0"?><catalog><tool id="1"><name>Strix</name></tool></catalog>',
      yaml: "name: Strix\nactive: true\nlocation: Pune",
      markdown: "# Strix Tools\n\nBuild the right system before building the software.\n\n- Developer utilities\n- Product tools",
      htmlmarkdown: "<h1>Strix Tools</h1><p>Browser-based developer utilities.</p><ul><li>Format</li><li>Convert</li></ul>",
      contrast: "#2A1E17",
      gradient: "",
      shadow: "",
      password: "",
      saas: "",
    };
    setInput(samples[tool.operation] ?? "");
    setSecondary(tool.operation === "diff" ? "Build the right system\nBefore building a product" : tool.operation === "contrast" ? "#FAF8F3" : "");
    setOutput(""); setError(""); setNotice("Example loaded.");
  };

  const run = async () => {
    setError(""); setNotice(""); setOutput("");
    try {
      switch (tool.operation) {
        case "json": {
          const parsed = JSON.parse(input);
          if (mode === "validate") setOutput("Valid JSON. Parsed successfully.");
          else setOutput(JSON.stringify(parsed, null, mode === "minify" ? 0 : Number(option)));
          break;
        }
        case "typescript": {
          const parsed = JSON.parse(input);
          setOutput(jsonToTypeScript(parsed, secondary.trim() || "Root"));
          break;
        }
        case "diff": {
          const result = simpleDiff(input, secondary);
          setOutput("Added lines: " + result.added + " | Removed lines: " + result.removed + "\n\n" + result.text);
          break;
        }
        case "regex": {
          const pattern = new RegExp(input, option);
          const matches = Array.from(secondary.matchAll(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g")));
          setOutput(matches.length ? matches.map((match, index) => "Match " + (index + 1) + " at " + match.index + ": " + match[0] + (match.length > 1 ? "\nGroups: " + JSON.stringify(match.slice(1)) : "")).join("\n\n") : "No matches found.");
          break;
        }
        case "jwt": {
          const parts = input.trim().split(".");
          if (parts.length < 2) throw new Error("A JWT must contain at least a header and payload segment.");
          const header = JSON.parse(decodeBase64Utf8(parts[0]));
          const payload = JSON.parse(decodeBase64Utf8(parts[1]));
          const exp = typeof payload.exp === "number" ? new Date(payload.exp * 1000) : null;
          setOutput("HEADER\n" + JSON.stringify(header, null, 2) + "\n\nPAYLOAD\n" + JSON.stringify(payload, null, 2) + "\n\nSIGNATURE\n" + (parts[2] || "(not provided)") + (exp ? "\n\nEXPIRATION\n" + exp.toISOString() + (exp.getTime() < Date.now() ? " — expired" : " — not expired") : ""));
          setNotice("Decoded locally. Signature authenticity has not been verified.");
          break;
        }
        case "base64": {
          setOutput(mode === "decode" ? decodeBase64Utf8(input.trim()) : encodeBase64Utf8(input));
          break;
        }
        case "uuid": {
          const count = Math.max(1, Math.min(1000, Number(secondary || 1)));
          const ids = Array.from({ length: count }, () => crypto.randomUUID());
          setOutput(ids.join("\n"));
          break;
        }
        case "timestamp": {
          if (mode === "to-date") {
            const numeric = Number(input);
            if (!Number.isFinite(numeric)) throw new Error("Enter a valid Unix timestamp.");
            const date = new Date(numeric * (option === "seconds" ? 1000 : 1));
            if (Number.isNaN(date.getTime())) throw new Error("Timestamp is outside the supported date range.");
            setOutput("UTC: " + date.toISOString() + "\nLocal: " + date.toString() + "\nUnix seconds: " + Math.floor(date.getTime() / 1000) + "\nUnix milliseconds: " + date.getTime());
          } else {
            const date = new Date(input);
            if (Number.isNaN(date.getTime())) throw new Error("Enter a valid date or ISO 8601 value.");
            setOutput(option === "seconds" ? String(Math.floor(date.getTime() / 1000)) : String(date.getTime()));
          }
          break;
        }
        case "sql": {
          const formatted = formatSql(input, Number(option));
          setOutput(mode === "lower" ? formatted.toLowerCase() : mode === "upper" ? formatted.toUpperCase() : formatted);
          break;
        }
        case "url": {
          if (mode === "encode") setOutput(encodeURIComponent(input));
          else if (mode === "decode") setOutput(decodeURIComponent(input));
          else {
            const parsed = new URL(input);
            setOutput("Protocol: " + parsed.protocol + "\nHost: " + parsed.host + "\nPath: " + parsed.pathname + "\nQuery: " + parsed.search + "\nFragment: " + parsed.hash + "\n\nParameters:\n" + Array.from(parsed.searchParams.entries()).map(([key,value]) => key + " = " + value).join("\n"));
          }
          break;
        }
        case "qr": {
          if (!input.trim()) throw new Error("Enter text or a URL to generate a QR code.");
          await loadQrLibrary();
          if (!qrRef.current || !window.QRCode) throw new Error("QR renderer is not available.");
          qrRef.current.innerHTML = "";
          const levels = window.QRCode.CorrectLevel;
          new window.QRCode(qrRef.current, { text: input, width: 280, height: 280, correctLevel: levels?.M });
          setQrReady(true);
          setOutput("QR code generated for " + input.length + " characters.");
          break;
        }
        case "image": {
          if (!imageFile) throw new Error("Choose an image file first.");
          const dataUrl = await new Promise<string>((resolve,reject) => {
            const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("Could not read image file.")); reader.readAsDataURL(imageFile);
          });
          const image = new Image();
          await new Promise<void>((resolve,reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error("Unsupported or corrupted image.")); image.src = dataUrl; });
          const width = Number(fieldA) > 0 ? Math.min(Number(fieldA), 6000) : image.naturalWidth;
          const height = Number(fieldB) > 0 ? Math.min(Number(fieldB), 6000) : Math.round(image.naturalHeight * width / image.naturalWidth);
          const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
          const context = canvas.getContext("2d"); if (!context) throw new Error("Canvas is unavailable in this browser.");
          context.drawImage(image, 0, 0, width, height);
          const mime = option === "png" ? "image/png" : option === "webp" ? "image/webp" : "image/jpeg";
          const blob = await new Promise<Blob>((resolve,reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Image encoding failed.")), mime, Math.max(0.1,Math.min(1,Number(fieldC || 80)/100))));
          const url = URL.createObjectURL(blob); setImageResult(url); setImageName("strix-optimized." + option);
          setOutput("Original: " + image.naturalWidth + " × " + image.naturalHeight + " · " + (imageFile.size / 1024).toFixed(1) + " KB\nOutput: " + width + " × " + height + " · " + (blob.size / 1024).toFixed(1) + " KB\nSaved: " + Math.max(0,100 - blob.size / imageFile.size * 100).toFixed(1) + "%");
          break;
        }
        case "color": {
          const rgb = hexToRgb(input);
          const [r,g,b] = rgb;
          const hex = rgbToHex(r,g,b);
          const max = Math.max(r,g,b)/255, min = Math.min(r,g,b)/255, delta = max-min;
          let h = 0, s = 0; const l = (max+min)/2;
          if (delta) { s = delta/(1-Math.abs(2*l-1)); if (max === r/255) h = 60*(((g-b)/255)/delta%6); else if(max === g/255) h = 60*(((b-r)/255)/delta+2); else h = 60*(((r-g)/255)/delta+4); }
          const lines = ["HEX: " + hex, "RGB: rgb(" + r + ", " + g + ", " + b + ")", "HSL: hsl(" + Math.round((h+360)%360) + ", " + Math.round(s*100) + "%, " + Math.round(l*100) + "%)"];
          if (mode === "palette") {
            const complement = rgbToHex(255-r,255-g,255-b);
            const lighter = rgbToHex(r+(255-r)*0.35,g+(255-g)*0.35,b+(255-b)*0.35);
            const darker = rgbToHex(r*0.65,g*0.65,b*0.65);
            lines.push("Complementary: " + complement, "Tint: " + lighter, "Shade: " + darker);
          }
          setOutput(lines.join("\n")); break;
        }
        case "meta": {
          const data = JSON.parse(input);
          const title = String(data.title ?? ""), description = String(data.description ?? ""), url = String(data.url ?? ""), image = String(data.image ?? "");
          const tags = ['<title>' + escapeHtml(title) + '</title>', '<meta name="description" content="' + escapeHtml(description) + '">', '<link rel="canonical" href="' + escapeHtml(url) + '">', '<meta property="og:type" content="' + escapeHtml(String(data.type ?? "website")) + '">', '<meta property="og:title" content="' + escapeHtml(title) + '">', '<meta property="og:description" content="' + escapeHtml(description) + '">', '<meta property="og:url" content="' + escapeHtml(url) + '">', '<meta property="og:image" content="' + escapeHtml(image) + '">', '<meta name="twitter:card" content="summary_large_image">', '<meta name="twitter:title" content="' + escapeHtml(title) + '">', '<meta name="twitter:description" content="' + escapeHtml(description) + '">', '<meta name="twitter:image" content="' + escapeHtml(image) + '">'];
          setOutput(tags.join("\n"));
          if (title.length > 60 || description.length > 160) setNotice("Review title and description lengths. Search engines may rewrite snippets.");
          break;
        }
        case "sitemap": {
          if (mode === "generate") {
            const urls = input.split("\n").map(line => line.trim()).filter(Boolean);
            if (!urls.length) throw new Error("Add at least one URL, one per line.");
            const invalid = urls.filter(url => { try { return !["http:","https:"].includes(new URL(url).protocol); } catch { return true; } });
            if (invalid.length) throw new Error("Invalid absolute URLs: " + invalid.join(", "));
            setOutput('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + Array.from(new Set(urls)).map(url => "  <url>\n    <loc>" + escapeHtml(url) + "</loc>\n  </url>").join("\n") + "\n</urlset>");
          } else if (mode === "validate") {
            const doc = new DOMParser().parseFromString(input,"application/xml");
            if (doc.querySelector("parsererror")) throw new Error("XML is not well-formed. Check its syntax.");
            const locs = Array.from(doc.getElementsByTagName("loc")).map(node => node.textContent?.trim() ?? "");
            const invalid = locs.filter(url => { try { return !["http:","https:"].includes(new URL(url).protocol); } catch { return true; } });
            const duplicateCount = locs.length - new Set(locs).size;
            setOutput("XML is well-formed.\nURL entries: " + locs.length + "\nDuplicate entries: " + duplicateCount + "\nInvalid URL entries: " + invalid.length + (invalid.length ? "\n\n" + invalid.join("\n") : ""));
          } else {
            const lines = ["User-agent: *", ...input.split("\n").map(line => line.trim()).filter(Boolean).map(line => /^(Allow|Disallow|Sitemap):/i.test(line) ? line : "Disallow: " + line)];
            setOutput(lines.join("\n"));
          }
          break;
        }
        case "jsoncsv": {
          if (mode === "json-to-csv") {
            const records = JSON.parse(input);
            if (!Array.isArray(records)) throw new Error("JSON to CSV expects an array of objects.");
            const columns = Array.from(new Set(records.flatMap((row: unknown) => row && typeof row === "object" ? Object.keys(row as object) : [])));
            setOutput(rowsToCsv([columns, ...records.map((row: Record<string,unknown>) => columns.map(column => row?.[column]))]));
          } else {
            const rows = csvToRows(input);
            if (rows.length < 2) throw new Error("CSV must contain a header row and at least one data row.");
            const [headers,...values] = rows;
            setOutput(JSON.stringify(values.map(row => Object.fromEntries(headers.map((header,index) => [header,row[index] ?? ""]))),null,2));
          }
          break;
        }
        case "xml": {
          const doc = new DOMParser().parseFromString(input,"application/xml");
          if (doc.querySelector("parsererror")) throw new Error("XML is not well-formed. Review the parser error.");
          const serialized = new XMLSerializer().serializeToString(doc);
          if (mode === "minify") setOutput(serialized.replace(/>\s+</g,"><").trim());
          else {
            const formatted = serialized.replace(/></g,">\n<").split("\n");
            let depth = 0;
            setOutput(formatted.map(line => { if (/^<\//.test(line)) depth = Math.max(0,depth-1); const result = "  ".repeat(depth) + line; if (/^<[^!?/][^>]*[^/]?>$/.test(line) && !/\/>$/.test(line) && !new RegExp("<" + line.slice(1).split(/[\s>]/)[0] + "[^>]*>.*</").test(line)) depth++; return result; }).join("\n"));
          }
          break;
        }
        case "yaml": {
          if (mode === "yaml-to-json") setOutput(JSON.stringify(parseSimpleYaml(input),null,2));
          else setOutput(toSimpleYaml(JSON.parse(input)));
          break;
        }
        case "markdown": {
          setOutput(markdownPreview(input)); break;
        }
        case "htmlmarkdown": {
          setOutput(htmlToMarkdown(input)); break;
        }
        case "gradient": {
          const type = mode === "radial" ? "radial-gradient(circle, " : mode === "conic" ? "conic-gradient(from " + fieldC + "deg, " : "linear-gradient(" + fieldC + "deg, ";
          const css = "background: " + type + fieldA + ", " + fieldB + ");";
          setOutput(css); break;
        }
        case "shadow": {
          const css = "box-shadow: " + fieldA + "px " + fieldB + "px " + fieldC + "px " + fieldD + "px rgba(0, 0, 0, 0.2);";
          setOutput(css); break;
        }
        case "contrast": {
          const first = luminance(hexToRgb(input)), second = luminance(hexToRgb(secondary));
          const ratio = (Math.max(first,second)+0.05)/(Math.min(first,second)+0.05);
          setOutput("Contrast ratio: " + ratio.toFixed(2) + ":1\nWCAG AA normal text: " + (ratio >= 4.5 ? "PASS" : "FAIL") + "\nWCAG AA large text: " + (ratio >= 3 ? "PASS" : "FAIL") + "\nWCAG AAA normal text: " + (ratio >= 7 ? "PASS" : "FAIL") + "\nWCAG AAA large text: " + (ratio >= 4.5 ? "PASS" : "FAIL") + "\nNon-text UI components (3:1): " + (ratio >= 3 ? "PASS" : "FAIL"));
          break;
        }
        case "password": {
          const length = Math.max(8,Math.min(128,Number(secondary || 20)));
          const alphabet = mode === "passphrase" ? "abcdefghjkmnpqrstuvwxyz" : "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*+-_";
          const bytes = new Uint32Array(length); crypto.getRandomValues(bytes);
          if (mode === "passphrase") {
            const words = ["amber","anchor","apricot","arch","atlas","bamboo","beacon","birch","canyon","cedar","cobalt","comet","delta","ember","falcon","fern","fjord","flint","forest","harbor","hazel","indigo","island","jasmine","juniper","kestrel","lantern","maple","meadow","mercury","nebula","ocean","olive","onyx","orchid","otter","pebble","pine","planet","raven","river","saffron","silver","spruce","summit","tiger","violet","willow","zephyr"];
            setOutput(Array.from({length:Math.max(3,Math.min(8,Math.round(length/4)))},(_,index)=>words[bytes[index]%words.length]).join("-"));
          } else setOutput(Array.from(bytes,byte=>alphabet[byte%alphabet.length]).join(""));
          break;
        }
        case "saas": {
          const customers = Math.max(0,Number(fieldA)), arpu = Math.max(0,Number(fieldB)), newCustomers = Math.max(0,Number(fieldC)), churn = Math.max(0,Math.min(100,Number(fieldD)))/100;
          let count = customers; const rows: string[] = ["Month | Customers | MRR | ARR"];
          for (let month=0;month<=12;month++) {
            if (month>0) count = Math.max(0,count*(1-churn)+newCustomers);
            const mrr = count*arpu;
            rows.push(month + " | " + Math.round(count) + " | " + mrr.toFixed(2) + " | " + (mrr*12).toFixed(2));
          }
          setOutput("Current MRR: " + (customers*arpu).toFixed(2) + "\nCurrent ARR: " + (customers*arpu*12).toFixed(2) + "\n\n" + rows.join("\n"));
          setNotice("Illustrative projection assumes constant ARPU, monthly new customers and monthly customer churn. It excludes expansion, contraction, refunds and non-recurring revenue.");
          break;
        }
        default: throw new Error("This tool is not configured.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to process this input.");
    }
  };

  const copy = async (value = output) => {
    if (!value) return;
    try { await navigator.clipboard.writeText(value); setNotice("Copied to clipboard."); }
    catch { setError("Clipboard access is unavailable. Select and copy the output manually."); }
  };

  const download = () => {
    if (tool.operation === "image" && imageResult) {
      const anchor = document.createElement("a"); anchor.href = imageResult; anchor.download = imageName; anchor.click(); return;
    }
    if (tool.operation === "qr" && qrRef.current) {
      const canvas = qrRef.current.querySelector("canvas");
      const image = qrRef.current.querySelector("img");
      const href = canvas?.toDataURL("image/png") || image?.src;
      if (href) { const anchor = document.createElement("a"); anchor.href = href; anchor.download = "strix-qr-code.png"; anchor.click(); }
      else setError("Generate the QR code before downloading.");
      return;
    }
    if (!output) return;
    const extension = tool.operation === "json" || tool.operation === "jsoncsv" || tool.operation === "yaml" ? (tool.operation === "yaml" ? (mode === "yaml-to-json" ? "json" : "yaml") : "json") : tool.operation === "xml" || tool.operation === "sitemap" ? "xml" : tool.operation === "sql" ? "sql" : tool.operation === "markdown" || tool.operation === "htmlmarkdown" ? "md" : "txt";
    const blob = new Blob([output], {type:"text/plain;charset=utf-8"});
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href=url; anchor.download="strix-tool-output." + extension; anchor.click(); URL.revokeObjectURL(url);
  };

  const reset = () => {
    setInput(""); setSecondary(""); setOutput(""); setError(""); setNotice(""); setImageFile(null); setImagePreview(""); setImageResult(""); setQrReady(false);
    if (qrRef.current) qrRef.current.innerHTML = "";
  };

  const inputLabel = tool.operation === "diff" ? "Original text" : tool.operation === "regex" ? "Regular expression" : tool.operation === "jwt" ? "JSON Web Token" : tool.operation === "timestamp" ? "Timestamp or date" : tool.operation === "sql" ? "SQL query" : tool.operation === "url" ? "URL or text" : tool.operation === "qr" ? "Text or URL" : tool.operation === "meta" ? "Page metadata (JSON)" : tool.operation === "sitemap" ? "URLs, sitemap XML or robots rules" : tool.operation === "jsoncsv" ? "JSON or CSV data" : tool.operation === "xml" ? "XML document" : tool.operation === "yaml" ? "YAML or JSON" : tool.operation === "markdown" ? "Markdown source" : tool.operation === "htmlmarkdown" ? "HTML source" : tool.operation === "contrast" ? "Foreground color (HEX)" : tool.operation === "color" ? "HEX color" : tool.operation === "gradient" || tool.operation === "shadow" ? "Configure the preview" : "Input";
  const placeholder = tool.operation === "json" || tool.operation === "typescript" ? '{\n  "name": "Strix"\n}' : tool.operation === "regex" ? "^[a-z]+$" : tool.operation === "jwt" ? "Paste a JWT (header.payload.signature)" : tool.operation === "timestamp" ? "1735689600" : tool.operation === "sql" ? "select * from users where active = true;" : tool.operation === "url" ? "https://example.com/?q=hello world" : tool.operation === "meta" ? '{"title":"Page title","description":"Page description","url":"https://example.com/","image":"https://example.com/og.png"}' : tool.operation === "sitemap" ? "https://example.com/\nhttps://example.com/about/" : tool.operation === "jsoncsv" ? '[{"name":"Strix","type":"Studio"}]' : tool.operation === "xml" ? "<root><item>value</item></root>" : tool.operation === "yaml" ? "name: Strix\nactive: true" : tool.operation === "markdown" ? "# Heading\n\nWrite Markdown here..." : tool.operation === "htmlmarkdown" ? "<h1>Heading</h1><p>Page content</p>" : tool.operation === "contrast" ? "#2A1E17" : tool.operation === "color" ? "#F7931E" : tool.operation === "qr" ? "https://strix.website/" : "Enter or paste your input here...";

  return <div className="grid gap-8 xl:grid-cols-[minmax(0,1.3fr)_minmax(20rem,.7fr)]">
    <section className="min-w-0 space-y-5">
      <div className="flex items-center justify-between gap-3 border-b border-border pb-3"><label className="font-mono text-[10px] font-semibold uppercase tracking-[.2em] text-muted-foreground">{inputLabel}</label><button type="button" onClick={setSample} className="text-xs text-primary underline underline-offset-4">Load example</button></div>
      {tool.operation === "image" ? <div className="space-y-4">
        <label className="flex min-h-44 cursor-pointer flex-col items-center justify-center border border-dashed border-border bg-surface-warm p-6 text-center transition-colors hover:border-primary"><ArrowDownToLine className="mb-3 size-6 text-primary"/><span className="text-sm font-semibold">Choose an image</span><span className="mt-1 text-xs text-muted-foreground">JPG, PNG or WebP · processed in this browser</span><input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={event => {const file=event.target.files?.[0]; if(file){setImageFile(file);setImagePreview(URL.createObjectURL(file));setImageResult("");setError("");}}}/></label>
        {imagePreview && <img src={imagePreview} alt="Selected image preview" className="max-h-64 max-w-full border border-border object-contain"/>}
        <div className="grid grid-cols-2 gap-3"><Field label="Width (px)" value={fieldA} onChange={setFieldA} /><Field label="Height (px, optional)" value={fieldB} onChange={setFieldB}/><Field label="Quality (1–100)" value={fieldC} onChange={setFieldC}/><SelectField label="Output format" value={option} onChange={setOption} options={[["jpeg","JPEG"],["png","PNG"],["webp","WebP"]]}/></div>
      </div> : tool.operation === "gradient" ? <div className="space-y-4">
        <SelectField label="Gradient type" value={mode} onChange={setMode} options={[["linear","Linear"],["radial","Radial"],["conic","Conic"]]}/>
        <div className="grid grid-cols-2 gap-3"><ColorField label="First color" value={fieldA} onChange={setFieldA}/><ColorField label="Second color" value={fieldB} onChange={setFieldB}/></div>
        <Field label="Angle (degrees)" value={fieldC} onChange={setFieldC}/>
        <div className="h-36 border border-border" style={{background:mode==="radial"?"radial-gradient(circle, "+fieldA+", "+fieldB+")":mode==="conic"?"conic-gradient(from "+fieldC+"deg, "+fieldA+", "+fieldB+")":"linear-gradient("+fieldC+"deg, "+fieldA+", "+fieldB+")"}}/>
      </div> : tool.operation === "shadow" ? <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Adjust the shadow values and inspect the preview.</p>
        <div className="grid grid-cols-2 gap-3"><Field label="Horizontal offset" value={fieldA} onChange={setFieldA}/><Field label="Vertical offset" value={fieldB} onChange={setFieldB}/><Field label="Blur radius" value={fieldC} onChange={setFieldC}/><Field label="Spread radius" value={fieldD} onChange={setFieldD}/></div>
        <div className="flex h-36 items-center justify-center border border-border bg-surface-warm"><div className="size-24 bg-card" style={{boxShadow:fieldA+"px "+fieldB+"px "+fieldC+"px "+fieldD+"px rgba(0,0,0,.2)"}}/></div>
      </div> : tool.operation === "contrast" ? <div className="space-y-4"><input value={input} onChange={event=>setInput(event.target.value)} placeholder="#2A1E17" className="min-h-12 w-full border border-border bg-background px-3 font-mono text-sm outline-none focus:border-primary"/><label className="block text-xs font-semibold text-muted-foreground">Background color</label><input value={secondary} onChange={setSecondary} placeholder="#FAF8F3" className="min-h-12 w-full border border-border bg-background px-3 font-mono text-sm outline-none focus:border-primary"/><div className="flex min-h-24 items-center justify-center border border-border p-4" style={{background:secondary||"#FAF8F3",color:input||"#2A1E17"}}><span className="text-center text-lg font-semibold">Sample text · Aa 123</span></div></div> : tool.operation === "color" ? <div className="space-y-4"><input value={input} onChange={setInput} placeholder="#F7931E" className="min-h-12 w-full border border-border bg-background px-3 font-mono text-sm outline-none focus:border-primary"/><div className="flex items-center gap-3"><input type="color" value={/^#[0-9a-f]{6}$/i.test(input)?input:"#F7931E"} onChange={event=>setInput(event.target.value)} className="size-14 cursor-pointer border border-border bg-card p-1"/><SelectField label="Operation" value={mode} onChange={setMode} options={[["convert","Convert formats"],["palette","Generate palette"]]}/></div></div> : <textarea value={input} onChange={event => setInput(event.target.value)} spellCheck={false} placeholder={placeholder} rows={12} className="min-h-72 w-full resize-y border border-border bg-background p-4 font-mono text-xs leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary sm:text-sm"/>}
      {tool.operation === "diff" && <textarea value={secondary} onChange={event=>setSecondary(event.target.value)} spellCheck={false} placeholder="Modified text" rows={8} className="min-h-40 w-full resize-y border border-border bg-background p-4 font-mono text-xs leading-6 outline-none placeholder:text-muted-foreground/70 focus:border-primary sm:text-sm"/>}
      {tool.operation === "regex" && <div className="grid gap-3 sm:grid-cols-2"><Field label="Test text" value={secondary} onChange={setSecondary}/><SelectField label="Regex flags" value={option} onChange={setOption} options={[["g","Global"],["gi","Global + ignore case"],["gm","Global + multiline"],["gim","Global + multiline + ignore case"]]}/></div>}
      {tool.operation === "typescript" && <Field label="Root interface name" value={secondary} onChange={setSecondary} placeholder="Root"/>}
      {tool.operation === "contrast" && <p className="text-xs text-muted-foreground">Enter valid HEX colors for both fields. Calculations use WCAG relative luminance.</p>}
      {["timestamp","base64","url","sql","sitemap","jsoncsv","xml","yaml","password"].includes(tool.operation) && <div className="grid gap-3 sm:grid-cols-2">
        {tool.operation === "timestamp" && <><SelectField label="Conversion" value={mode} onChange={setMode} options={[["to-date","Timestamp → date"],["to-timestamp","Date → timestamp"]]}/><SelectField label="Timestamp unit" value={option} onChange={setOption} options={[["seconds","Seconds"],["milliseconds","Milliseconds"]]}/></>}
        {tool.operation === "base64" && <SelectField label="Operation" value={mode} onChange={setMode} options={[["encode","Encode"],["decode","Decode"]]}/>}
        {tool.operation === "url" && <SelectField label="Operation" value={mode} onChange={setMode} options={[["encode","Encode component"],["decode","Decode component"],["parse","Parse full URL"]]}/>}
        {tool.operation === "sql" && <><SelectField label="Keyword case" value={mode} onChange={setMode} options={[["format","Preserve case"],["upper","Uppercase"],["lower","Lowercase"]]}/><SelectField label="Indentation" value={option} onChange={setOption} options={[["2","2 spaces"],["4","4 spaces"]]}/></>}
        {tool.operation === "sitemap" && <SelectField label="Workspace" value={mode} onChange={setMode} options={[["generate","Generate sitemap"],["validate","Validate sitemap XML"],["robots","Generate robots.txt"]]}/>}
        {tool.operation === "jsoncsv" && <SelectField label="Conversion" value={mode} onChange={setMode} options={[["json-to-csv","JSON → CSV"],["csv-to-json","CSV → JSON"]]}/>}
        {tool.operation === "xml" && <SelectField label="Operation" value={mode} onChange={setMode} options={[["format","Format XML"],["minify","Minify XML"]]}/>}
        {tool.operation === "yaml" && <SelectField label="Conversion" value={mode} onChange={setMode} options={[["yaml-to-json","YAML → JSON"],["json-to-yaml","JSON → YAML"]]}/>}
        {tool.operation === "password" && <><SelectField label="Generator" value={mode} onChange={setMode} options={[["password","Password"],["passphrase","Passphrase"]]}/><Field label={mode==="password"?"Password length":"Word count target"} value={secondary} onChange={setSecondary} placeholder="20"/></>}
      </div>}
      {tool.operation === "uuid" && <Field label="Number of UUIDs (1–1,000)" value={secondary} onChange={setSecondary} placeholder="1"/>}
      {tool.operation === "saas" && <div className="grid grid-cols-2 gap-3"><Field label="Current customers" value={fieldA} onChange={setFieldA}/><Field label="Monthly ARPU" value={fieldB} onChange={setFieldB}/><Field label="New customers / month" value={fieldC} onChange={setFieldC}/><Field label="Monthly churn (%)" value={fieldD} onChange={setFieldD}/></div>}
      <div className="flex flex-wrap gap-2 border-t border-border pt-4">
        <button type="button" onClick={run} className="inline-flex min-h-11 items-center gap-2 border border-primary bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"><Sparkles className="size-4"/>Run tool</button>
        <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-2 border border-border px-4 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground"><RotateCcw className="size-4"/>Reset</button>
      </div>
      {error && <div role="alert" className="border border-red-500/40 bg-red-500/5 p-3 text-sm text-red-600 dark:text-red-400">{error}</div>}
      {notice && <p role="status" className="text-xs text-muted-foreground">{notice}</p>}
    </section>
    <section className="min-w-0 space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3"><p className="font-mono text-[10px] font-semibold uppercase tracking-[.2em] text-muted-foreground">Result</p><span className="font-mono text-[9px] uppercase tracking-[.16em] text-primary">Local output</span></div>
      {tool.operation === "qr" && <div ref={qrRef} className="flex min-h-72 items-center justify-center border border-border bg-white p-4 [&_img]:max-w-full [&_canvas]:max-w-full"><p className="text-xs text-slate-500">QR preview will appear here.</p></div>}
      {tool.operation === "image" && imageResult && <img src={imageResult} alt="Compressed output preview" className="max-h-72 max-w-full border border-border object-contain"/>}
      {tool.operation === "markdown" && output && <div className="prose min-h-36 max-w-none border border-border bg-card p-5 text-sm" dangerouslySetInnerHTML={{__html:output}}/>}
      <pre className="min-h-64 max-h-[34rem] overflow-auto whitespace-pre-wrap break-words border border-border bg-[#171614] p-4 font-mono text-xs leading-6 text-[#F5F0E8]">{output || (tool.operation === "qr" ? "Generate a QR code to see the result." : "Your result will appear here.")}</pre>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={()=>copy()} disabled={!output} className="inline-flex min-h-10 items-center gap-2 border border-border px-3 text-xs font-semibold transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"><Copy className="size-3.5"/>Copy result</button>
        <button type="button" onClick={download} disabled={!output} className="inline-flex min-h-10 items-center gap-2 border border-border px-3 text-xs font-semibold transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"><ArrowDownToLine className="size-3.5"/>Download</button>
      </div>
      {tool.operation === "qr" && qrReady && <p className="text-xs text-muted-foreground">The QR code is rendered locally. The QR library is loaded from a public static CDN; your text is not sent to that CDN.</p>}
      {tool.operation === "image" && <p className="text-xs text-muted-foreground">Image encoding happens locally with the browser Canvas API. Some formats may not preserve transparency.</p>}
      <div className="flex items-start gap-3 border border-border bg-surface-warm p-4"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary"/><div><p className="text-xs font-semibold">Privacy by design</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Inputs are processed in your browser. Do not use this page to verify secrets, credentials or signatures; local decoding is not a substitute for security verification.</p></div></div>
    </section>
  </div>;
}

function Field({label,value,onChange,placeholder}:{label:string;value:string;onChange:(value:string)=>void;placeholder?:string}) {
  return <label className="block space-y-1.5"><span className="block text-xs font-semibold text-muted-foreground">{label}</span><input value={value} onChange={event=>onChange(event.target.value)} placeholder={placeholder} className="min-h-11 w-full border border-border bg-background px-3 text-sm outline-none focus:border-primary"/></label>;
}
function SelectField({label,value,onChange,options}:{label:string;value:string;onChange:(value:string)=>void;options:Array<[string,string]>}) {
  return <label className="block space-y-1.5"><span className="block text-xs font-semibold text-muted-foreground">{label}</span><select value={value} onChange={event=>onChange(event.target.value)} className="min-h-11 w-full border border-border bg-background px-3 text-sm outline-none focus:border-primary">{options.map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>;
}
function ColorField({label,value,onChange}:{label:string;value:string;onChange:(value:string)=>void}) {
  return <label className="block space-y-1.5"><span className="block text-xs font-semibold text-muted-foreground">{label}</span><div className="flex min-h-11 items-center gap-2 border border-border bg-background px-2"><input type="color" value={/^#[0-9a-f]{6}$/i.test(value)?value:"#F7931E"} onChange={event=>onChange(event.target.value)} className="size-8 cursor-pointer border-0 bg-transparent"/><input value={value} onChange={event=>onChange(event.target.value)} className="w-full bg-transparent font-mono text-xs outline-none"/></div></label>;
}
