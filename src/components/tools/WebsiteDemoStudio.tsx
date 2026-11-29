import { useEffect, useRef, useState } from "react";
import { Download, MonitorPlay, Radio, ShieldCheck, Square, Copy, ListTree } from "lucide-react";
import { STRIX_SHOWCASE_BOOKMARKLET } from "../../lib/tools/showcase-agent";

type Ratio = { id: string; label: string; width: number; height: number; hint: string };
const RATIOS: Ratio[] = [
  { id: "16:9", label: "Landscape", width: 1920, height: 1080, hint: "YouTube · presentations" },
  { id: "9:16", label: "Portrait", width: 1080, height: 1920, hint: "Reels · Shorts · TikTok" },
  { id: "1:1", label: "Square", width: 1080, height: 1080, hint: "Feed posts" },
  { id: "4:5", label: "Portrait feed", width: 1080, height: 1350, hint: "Instagram feed" },
  { id: "4:3", label: "Classic", width: 1440, height: 1080, hint: "Slides · legacy displays" },
  { id: "3:2", label: "Photo", width: 1440, height: 960, hint: "Editorial · showcase" },
];

function normaliseUrl(value: string): string {
  const trimmed = value.trim();
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed;
  const parsed = new URL(candidate);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("Enter a valid http or https website URL.");
  if (!parsed.hostname || !parsed.hostname.includes(".")) throw new Error("Enter a complete website address, such as example.com.");
  return parsed.href;
}

function getRecorderMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  return ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find(type => MediaRecorder.isTypeSupported(type)) || "";
}

export default function WebsiteDemoStudio() {
  const [url, setUrl] = useState("");
  const [normalUrl, setNormalUrl] = useState("");
  const [ratio, setRatio] = useState("16:9");
  const [quality, setQuality] = useState("high");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [agentCopied, setAgentCopied] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [includeAudio, setIncludeAudio] = useState(true);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const animationRef = useRef<number | null>(null);
  const sourceVideoRef = useRef<HTMLVideoElement | null>(null);
  const startedAtRef = useRef(0);
  const selected = RATIOS.find(item => item.id === ratio) ?? RATIOS[0];
  const isRecording = status === "recording";

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (sourceVideoRef.current) sourceVideoRef.current.srcObject = null;
    streamRef.current?.getTracks().forEach(track => track.stop());
    recorderRef.current?.state === "recording" && recorderRef.current.stop();
  }, []);

  const copyShowcaseAgent = async () => {
    try {
      await navigator.clipboard.writeText(STRIX_SHOWCASE_BOOKMARKLET);
      setAgentCopied(true);
      setMessage("Showcase bookmarklet copied. Save it as a browser bookmark, then open your website and run that bookmark.");
    } catch {
      setMessage("Clipboard access is unavailable. Open this page in a secure browser context and try again.");
    }
  };

  const openWebsite = () => {
    setMessage("");
    try {
      const next = normaliseUrl(url);
      setNormalUrl(next);
      window.open(next, "_blank", "noopener,noreferrer");
      setStatus("ready");
      setMessage("Website opened in a new tab. Return here and choose Share website tab to capture it.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not open this URL.");
    }
  };

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
  };

  const startRecording = async () => {
    setMessage("");
    setRecordingUrl(current => { if (current) URL.revokeObjectURL(current); return ""; });
    if (!normalUrl) {
      try { setNormalUrl(normaliseUrl(url)); }
      catch (error) { setStatus("error"); setMessage(error instanceof Error ? error.message : "Enter a valid URL."); return; }
    }
    if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === "undefined") {
      setStatus("error");
      setMessage("This browser does not support tab capture and MediaRecorder. Use a recent desktop version of Chrome, Edge, or another browser that supports screen sharing.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30, max: 60 } },
        audio: includeAudio,
      });
      streamRef.current = stream;
      const sourceVideo = document.createElement("video");
      sourceVideo.muted = true;
      sourceVideo.playsInline = true;
      sourceVideo.srcObject = stream;
      sourceVideoRef.current = sourceVideo;
      await sourceVideo.play();

      // Render the shared tab into the selected dimensions using a centered cover crop.
      const canvas = document.createElement("canvas");
      canvas.width = selected.width;
      canvas.height = selected.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas video rendering is not available in this browser.");
      const drawFrame = () => {
        if (sourceVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && sourceVideo.videoWidth && sourceVideo.videoHeight) {
          const scale = Math.max(canvas.width / sourceVideo.videoWidth, canvas.height / sourceVideo.videoHeight);
          const cropWidth = canvas.width / scale;
          const cropHeight = canvas.height / scale;
          const cropX = (sourceVideo.videoWidth - cropWidth) / 2;
          const cropY = (sourceVideo.videoHeight - cropHeight) / 2;
          context.drawImage(sourceVideo, cropX, cropY, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
        }
        animationRef.current = requestAnimationFrame(drawFrame);
      };
      drawFrame();
      const canvasStream = canvas.captureStream(30);
      const audioTracks = includeAudio ? stream.getAudioTracks() : [];
      const outputStream = new MediaStream([...canvasStream.getVideoTracks(), ...audioTracks]);
      const mimeType = getRecorderMimeType();
      const recorder = new MediaRecorder(outputStream, mimeType ? { mimeType, videoBitsPerSecond: quality === "high" ? 8_000_000 : 4_000_000 } : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = event => { if (event.data.size > 0) chunksRef.current.push(event.data); };
      recorder.onerror = () => { setStatus("error"); setMessage("Recording failed. Check browser permissions and available memory."); stopTracks(); };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "video/webm" });
        if (!blob.size) {
          setStatus("error");
          setMessage("The browser did not return any video data. Try recording again.");
        } else {
          setRecordingUrl(URL.createObjectURL(blob));
          setStatus("complete");
          setMessage("Recording ready. Preview it and download your WebM video.");
        }
        stopTracks();
        if (animationRef.current) cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
        if (sourceVideoRef.current) sourceVideoRef.current.srcObject = null;
        sourceVideoRef.current = null;
        canvasStream.getTracks().forEach(track => track.stop());
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
      };
      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (recorder.state === "recording") recorder.stop();
      }, { once: true });
      recorderRef.current = recorder;
      startedAtRef.current = Date.now();
      setDuration(0);
      recorder.start(1000);
      setStatus("recording");
      timerRef.current = window.setInterval(() => setDuration(Math.floor((Date.now() - startedAtRef.current) / 1000)), 500);
      setMessage("Recording the shared browser tab. Navigate through the website to create your walkthrough.");
    } catch (error) {
      stopTracks();
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
      if (sourceVideoRef.current) sourceVideoRef.current.srcObject = null;
      sourceVideoRef.current = null;
      setStatus("ready");
      if (error instanceof DOMException && error.name === "NotAllowedError") setMessage("Screen sharing was cancelled or permission was denied. Select Share website tab and try again.");
      else setMessage(error instanceof Error ? error.message : "Could not start screen capture.");
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  const download = () => {
    if (!recordingUrl) return;
    const anchor = document.createElement("a");
    anchor.href = recordingUrl;
    anchor.download = "strix-website-demo-" + ratio.replace(":", "x") + ".webm";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const reset = () => {
    if (isRecording) stopRecording();
    if (recordingUrl) URL.revokeObjectURL(recordingUrl);
    setRecordingUrl("");
    setUrl("");
    setNormalUrl("");
    setDuration(0);
    setStatus("idle");
    setMessage("");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return mins + ":" + secs;
  };

  return <div className="space-y-8">
    <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-5 border border-border bg-card p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">01 / Website source</p>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><ShieldCheck className="size-3.5"/> Local capture</span>
        </div>
        <h2 className="editorial-serif text-3xl sm:text-4xl">Start with a website URL.</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">Open your website, share its browser tab, and record a guided walkthrough. No upload, account, or Strix backend.</p>
        <label className="block space-y-2">
          <span className="text-xs font-semibold text-muted-foreground">Website URL</span>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input value={url} onChange={event => setUrl(event.target.value)} onKeyDown={event => { if (event.key === "Enter") openWebsite(); }} type="url" inputMode="url" placeholder="https://yourwebsite.com" className="min-h-12 min-w-0 flex-1 border border-border bg-background px-4 text-sm outline-none transition-colors focus:border-primary"/>
            <button type="button" onClick={openWebsite} className="inline-flex min-h-12 items-center justify-center gap-2 border border-primary bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90"><MonitorPlay className="size-4"/>Open website</button>
          </div>
        </label>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted-foreground">
          <span>HTTP / HTTPS</span><span>·</span><span>Same-origin page discovery</span><span>·</span><span>Capture by browser permission</span>
        </div>
        <div className="border border-border bg-surface-warm p-4">
          <div className="flex items-start gap-3">
            <ListTree className="mt-0.5 size-5 shrink-0 text-primary"/>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Install the Showcase Agent</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Copy the bookmarklet. In your desktop browser, create a bookmark, edit its URL/location to the copied JavaScript, and save it. Open the target website and run that bookmark. The agent checks its sitemap and same-origin links, then showcases safe buttons and menus inside the website tab. It inspects up to 100 pages per run.</p>
              <button type="button" onClick={copyShowcaseAgent} className="mt-3 inline-flex min-h-10 items-center gap-2 border border-primary px-4 text-xs font-semibold text-primary hover:bg-primary/5"><Copy className="size-3.5"/>{agentCopied ? "Bookmarklet copied" : "Copy showcase bookmarklet"}</button>
            </div>
          </div>
        </div>
        {normalUrl && <p className="break-all border-l-2 border-primary pl-3 text-xs text-muted-foreground">Selected website: {normalUrl}</p>}
      </div>
      <div className="space-y-4 border border-border bg-surface-warm p-5">
        <p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">Capture workflow</p>
        {["Enter a website URL", "Open it in a browser tab", "Share that tab with audio if needed", "Navigate and stop when finished"].map((item, index) => <div key={item} className="flex items-start gap-3"><span className="grid size-6 shrink-0 place-items-center border border-border font-mono text-[10px] text-primary">{String(index + 1).padStart(2, "0")}</span><p className="pt-1 text-xs leading-relaxed text-muted-foreground">{item}</p></div>)}
        <p className="border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground">Tip: close unrelated tabs and hide personal notifications before sharing your screen.</p>
      </div>
    </section>

    <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-5 border border-border bg-card p-5 sm:p-7">
        <p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">02 / Video format</p>
        <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="editorial-serif text-3xl">Choose an aspect ratio.</h2><p className="mt-2 text-sm text-muted-foreground">Select the destination format before capturing.</p></div><span className="font-mono text-xs text-muted-foreground">{selected.width} × {selected.height}</span></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {RATIOS.map(item => <button key={item.id} type="button" onClick={() => setRatio(item.id)} aria-pressed={ratio === item.id} className={"group flex min-h-32 flex-col items-center justify-center gap-2 border p-3 transition-colors " + (ratio === item.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/60")}>
            <span className="flex h-14 w-20 items-center justify-center"><span className={"block border-2 transition-colors " + (ratio === item.id ? "border-primary bg-primary/10" : "border-muted-foreground/50")} style={{ width: item.width / Math.max(item.width, item.height) * 68, height: item.height / Math.max(item.width, item.height) * 52 }}/></span>
            <span className="font-mono text-xs font-semibold">{item.id}</span><span className="text-[10px] text-muted-foreground">{item.label}</span><span className="text-center text-[9px] text-muted-foreground">{item.hint}</span>
          </button>)}
        </div>
        <div className="grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
          <label className="block space-y-2"><span className="text-xs font-semibold text-muted-foreground">Recording quality</span><select value={quality} onChange={event => setQuality(event.target.value)} className="min-h-11 w-full border border-border bg-background px-3 text-sm"><option value="high">High · larger file</option><option value="standard">Standard · smaller file</option></select></label>
          <label className="flex min-h-11 items-center gap-3 self-end border border-border px-3 text-xs text-muted-foreground"><input type="checkbox" checked={includeAudio} onChange={event => setIncludeAudio(event.target.checked)} className="size-4 accent-[var(--primary)]"/> Include tab audio when available</label>
        </div>
      </div>
      <div className="space-y-5 border border-border bg-[#171614] p-5 text-[#f5f0e8] sm:p-7">
        <p className="font-mono text-[10px] uppercase tracking-[.2em] text-[#f7931e]">03 / Capture control</p>
        <div className="flex items-center justify-between"><h2 className="editorial-serif text-3xl">Recording</h2><span className={"inline-flex items-center gap-2 font-mono text-[10px] uppercase " + (isRecording ? "text-red-400" : "text-[#aaa39a]")}><span className={"size-2 rounded-full " + (isRecording ? "animate-pulse bg-red-500" : "bg-[#77716a]")}/>{isRecording ? "Live" : status === "complete" ? "Ready" : "Standby"}</span></div>
        <div className="border border-white/15 bg-white/5 p-5 text-center"><p className="font-mono text-4xl tabular-nums">{formatTime(duration)}</p><p className="mt-2 text-[10px] uppercase tracking-[.18em] text-white/50">{selected.id} · {selected.width} × {selected.height}</p></div>
        {isRecording ? <button type="button" onClick={stopRecording} className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-500"><Square className="size-4 fill-current"/>Stop recording</button> : <button type="button" onClick={startRecording} className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#f7931e] px-4 text-sm font-semibold text-[#21170e] hover:bg-[#ffa640]"><Radio className="size-4"/>{status === "complete" ? "Record again" : "Share website tab & record"}</button>}
        <p className="text-[11px] leading-relaxed text-white/55">Start recording and select the website tab. Then run the saved Showcase Agent bookmark in that tab. The agent visits discovered pages and triggers safe visible buttons while the tab is being recorded.</p>
        {recordingUrl && <div className="space-y-3 border-t border-white/15 pt-4"><video src={recordingUrl} controls playsInline className="max-h-64 w-full border border-white/15 bg-black"/><button type="button" onClick={download} className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-[#f7931e] text-sm font-semibold text-[#f7931e] hover:bg-[#f7931e]/10"><Download className="size-4"/>Download WebM demo</button></div>}
        {message && <p role="status" className="border-t border-white/15 pt-3 text-xs leading-relaxed text-white/70">{message}</p>}
        <button type="button" onClick={reset} disabled={isRecording} className="text-xs text-white/50 underline underline-offset-4 hover:text-white disabled:opacity-30">Reset project</button>
      </div>
    </section>

    <div className="grid gap-4 border border-border bg-surface-warm p-5 sm:grid-cols-3">
      <div><p className="font-mono text-[9px] uppercase tracking-[.18em] text-primary">Browser-native</p><p className="mt-2 text-sm font-semibold">No upload required</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Capture uses getDisplayMedia and MediaRecorder in your browser.</p></div>
      <div><p className="font-mono text-[9px] uppercase tracking-[.18em] text-primary">User permission</p><p className="mt-2 text-sm font-semibold">You control capture</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Only the tab or screen you explicitly share is recorded.</p></div>
      <div><p className="font-mono text-[9px] uppercase tracking-[.18em] text-primary">Export format</p><p className="mt-2 text-sm font-semibold">WebM recording</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Canvas rendering crops the shared tab to the selected aspect ratio and exports at its configured pixel dimensions.</p></div>
    </div>
  </div>;
}
