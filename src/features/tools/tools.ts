export type ToolCategory = "Developer" | "SEO & Website" | "Design & Image" | "Converters" | "Accessibility" | "Security" | "Business" | "Video & Media";

export type ToolDefinition = {
  slug: string; name: string; category: ToolCategory; description: string;
  keywords: string[]; operation: string;
};

export const tools: ToolDefinition[] = [
  { slug:"json-formatter", name:"JSON Formatter & Validator", category:"Developer", description:"Format, minify and validate JSON directly in your browser.", keywords:["json","formatter","validator","minifier"], operation:"json" },
  { slug:"json-to-typescript", name:"JSON to TypeScript", category:"Developer", description:"Generate TypeScript interfaces and types from JSON structures.", keywords:["json","typescript","interfaces","types"], operation:"typescript" },
  { slug:"diff-checker", name:"Text & Code Diff Checker", category:"Developer", description:"Compare two versions of text or source code and inspect their differences.", keywords:["diff","compare","text","code"], operation:"diff" },
  { slug:"regex-tester", name:"Regex Tester", category:"Developer", description:"Test regular expressions against sample text and inspect matches and capture groups.", keywords:["regex","regexp","regular expression"], operation:"regex" },
  { slug:"jwt-decoder", name:"JWT Decoder", category:"Developer", description:"Decode JWT headers and payloads locally. Decoding does not verify signatures.", keywords:["jwt","token","json web token"], operation:"jwt" },
  { slug:"base64-converter", name:"Base64 Encoder / Decoder", category:"Developer", description:"Encode and decode text using Base64 and Base64URL.", keywords:["base64","encode","decode"], operation:"base64" },
  { slug:"uuid-generator", name:"UUID Generator", category:"Developer", description:"Generate cryptographically random UUID v4 identifiers.", keywords:["uuid","guid","identifier"], operation:"uuid" },
  { slug:"timestamp-converter", name:"Timestamp Converter", category:"Developer", description:"Convert Unix timestamps between seconds, milliseconds and readable dates.", keywords:["unix","timestamp","epoch","date"], operation:"timestamp" },
  { slug:"sql-formatter", name:"SQL Formatter", category:"Developer", description:"Format SQL queries with configurable indentation and keyword casing.", keywords:["sql","formatter","query"], operation:"sql" },
  { slug:"url-encoder", name:"URL Encoder / Decoder", category:"Developer", description:"Encode URL components, decode values and inspect URL parts.", keywords:["url","encode","decode","query string"], operation:"url" },
  { slug:"qr-generator", name:"QR Code Generator", category:"Design & Image", description:"Create downloadable QR codes for text, links, email, phone and Wi-Fi details.", keywords:["qr","qrcode","barcode"], operation:"qr" },
  { slug:"image-compressor", name:"Image Compressor & Resizer", category:"Design & Image", description:"Resize and compress images locally in your browser.", keywords:["image","compress","resize","webp"], operation:"image" },
  { slug:"color-palette", name:"Color Palette & Converter", category:"Design & Image", description:"Convert HEX, RGB, HSL and HSV colors and generate matching palettes.", keywords:["color","palette","hex","rgb","hsl"], operation:"color" },
  { slug:"meta-generator", name:"Meta Tag & Open Graph Generator", category:"SEO & Website", description:"Create SEO, Open Graph and social metadata tags with a live preview.", keywords:["seo","meta tags","open graph","twitter cards"], operation:"meta" },
  { slug:"sitemap-toolkit", name:"Sitemap & Robots.txt Toolkit", category:"SEO & Website", description:"Generate and inspect sitemap XML and robots.txt rules using supplied data.", keywords:["sitemap","robots.txt","seo","xml"], operation:"sitemap" },
  { slug:"json-csv-converter", name:"JSON to CSV / CSV to JSON", category:"Converters", description:"Convert structured JSON records and CSV data in either direction.", keywords:["json","csv","convert","data"], operation:"jsoncsv" },
  { slug:"xml-formatter", name:"XML Formatter & Validator", category:"Converters", description:"Format, minify and check XML documents for well-formedness.", keywords:["xml","formatter","validator"], operation:"xml" },
  { slug:"yaml-json-converter", name:"YAML to JSON / JSON to YAML", category:"Converters", description:"Convert YAML and JSON configuration data in either direction.", keywords:["yaml","json","convert","config"], operation:"yaml" },
  { slug:"markdown-editor", name:"Markdown Editor & Previewer", category:"Converters", description:"Write Markdown with a live preview and export the source file.", keywords:["markdown","editor","preview","documentation"], operation:"markdown" },
  { slug:"html-markdown", name:"HTML to Markdown Converter", category:"Converters", description:"Convert supplied HTML into clean Markdown content.", keywords:["html","markdown","convert"], operation:"htmlmarkdown" },
  { slug:"gradient-generator", name:"CSS Gradient Generator", category:"Design & Image", description:"Create linear, radial and conic gradients and copy the generated CSS.", keywords:["css","gradient","linear","radial"], operation:"gradient" },
  { slug:"box-shadow-generator", name:"CSS Box Shadow Generator", category:"Design & Image", description:"Design layered CSS box shadows using visual controls.", keywords:["css","box shadow","design"], operation:"shadow" },
  { slug:"contrast-checker", name:"Color Contrast Checker", category:"Accessibility", description:"Calculate WCAG contrast ratios for text and interface colors.", keywords:["wcag","contrast","accessibility","color"], operation:"contrast" },
  { slug:"password-generator", name:"Password & Passphrase Generator", category:"Security", description:"Generate random passwords and passphrases locally using Web Crypto.", keywords:["password","passphrase","generator","security"], operation:"password" },
  { slug:"saas-calculator", name:"SaaS MRR / ARR Calculator", category:"Business", description:"Model recurring revenue, customer additions, churn and SaaS growth scenarios.", keywords:["saas","mrr","arr","revenue","calculator"], operation:"saas" },
  { slug:"website-demo-generator", name:"Website Demo Video Generator", category:"Video & Media", description:"Turn a website walkthrough into a downloadable browser-recorded demo in landscape, portrait, square and other aspect ratios.", keywords:["website","demo","video","screen recorder","walkthrough","reels","shorts"], operation:"website-demo" },
];

export const toolCategories = ["All", "Developer", "SEO & Website", "Design & Image", "Converters", "Accessibility", "Security", "Business", "Video & Media"] as const;
