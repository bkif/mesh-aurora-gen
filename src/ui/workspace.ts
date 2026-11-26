import { generateBlobPath } from "../core/blobMath";
import {
  compileMeshCss,
  generateMeshStops,
  type HarmonyMode,
  type MeshStop,
} from "../core/gradientEngine";

export function mountWorkspace(root: HTMLElement): void {
  let seed = 4207;
  let mode: HarmonyMode = "cyberpunk";
  let showGrain = true;
  let stops: MeshStop[] = generateMeshStops(seed, mode);
  let activeDragId: string | null = null;

  root.innerHTML = `
    <div class="flex min-h-screen flex-col lg:flex-row">
      <aside class="w-full border-b border-white/10 bg-slate-900/90 p-5 lg:w-80 lg:border-r lg:border-b-0">
        <div class="mb-5">
          <h1 class="text-lg font-bold tracking-tight text-white">Mesh Aurora Gen</h1>
          <p class="text-xs text-slate-400">SVG Blob &amp; Multi-Stop Mesh Studio</p>
        </div>

        <div class="space-y-4">
          <label class="block text-xs font-medium text-slate-300">
            Color Harmony
            <select id="harmony-select" class="mt-1.5 w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white">
              <option value="cyberpunk" selected>Cyberpunk</option>
              <option value="analogous">Analogous</option>
              <option value="triadic">Triadic</option>
              <option value="pastel">Pastel</option>
            </select>
          </label>

          <div class="flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2">
            <span class="text-xs font-medium text-slate-300">SVG Noise Grain</span>
            <input id="grain-toggle" type="checkbox" checked class="h-4 w-4 accent-sky-400" />
          </div>

          <button id="randomize-btn" type="button" class="w-full rounded-lg bg-sky-400 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-300">
            Randomize Seed (<span id="seed-label">${seed}</span>)
          </button>

          <div class="grid grid-cols-2 gap-2 pt-2">
            <button id="copy-css-btn" type="button" class="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10">
              Copy CSS
            </button>
            <button id="copy-svg-btn" type="button" class="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10">
              Copy SVG
            </button>
          </div>
          <p id="copy-status" class="h-4 text-xs text-emerald-400" aria-live="polite"></p>
        </div>
      </aside>

      <main class="relative flex flex-1 items-center justify-center overflow-hidden p-6">
        <div id="stage" class="relative h-[460px] w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
          <svg id="blob-svg" viewBox="0 0 400 400" class="pointer-events-none absolute inset-0 h-full w-full opacity-45 mix-blend-screen">
            <defs>
              <filter id="grain-filter">
                <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
                <feColorMatrix type="saturate" values="0" />
              </filter>
            </defs>
            <path id="blob-path" fill="white" fill-opacity="0.22" />
            <rect id="grain-rect" width="400" height="400" filter="url(#grain-filter)" opacity="0.16" />
          </svg>

          <div class="pointer-events-none relative z-10 flex h-full items-center justify-center p-6">
            <div class="w-full max-w-sm rounded-2xl border border-white/25 bg-white/10 p-6 text-center shadow-xl backdrop-blur-md">
              <p class="text-xs font-semibold tracking-widest text-sky-200 uppercase">Live Preview</p>
              <h2 class="mt-1 text-xl font-bold text-white">Glassmorphic Card</h2>
              <p class="mt-2 text-xs text-slate-200/90">Drag the circular stops on the canvas to sculpt the mesh gradient.</p>
            </div>
          </div>

          <div id="handles-layer" class="absolute inset-0 z-20"></div>
        </div>
      </main>
    </div>
  `;

  const stage = root.querySelector<HTMLElement>("#stage")!;
  const handlesLayer = root.querySelector<HTMLElement>("#handles-layer")!;
  const blobPath = root.querySelector<SVGPathElement>("#blob-path")!;
  const grainRect = root.querySelector<SVGRectElement>("#grain-rect")!;
  const harmonySelect = root.querySelector<HTMLSelectElement>("#harmony-select")!;
  const grainToggle = root.querySelector<HTMLInputElement>("#grain-toggle")!;
  const randomizeBtn = root.querySelector<HTMLButtonElement>("#randomize-btn")!;
  const seedLabel = root.querySelector<HTMLElement>("#seed-label")!;
  const copyCssBtn = root.querySelector<HTMLButtonElement>("#copy-css-btn")!;
  const copySvgBtn = root.querySelector<HTMLButtonElement>("#copy-svg-btn")!;
  const copyStatus = root.querySelector<HTMLElement>("#copy-status")!;

  const render = () => {
    const css = compileMeshCss(stops);
    stage.setAttribute("style", css);
    blobPath.setAttribute("d", generateBlobPath({ seed }));
    grainRect.setAttribute("opacity", showGrain ? "0.16" : "0");
    seedLabel.textContent = String(seed);

    handlesLayer.innerHTML = "";
    for (const stop of stops) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.ariaLabel = `Drag color stop ${stop.id}`;
      btn.className =
        "absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-white shadow-md active:cursor-grabbing";
      btn.style.left = `${stop.x}%`;
      btn.style.top = `${stop.y}%`;
      btn.style.backgroundColor = stop.color;
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        activeDragId = stop.id;
      });
      handlesLayer.appendChild(btn);
    }
  };

  window.addEventListener("pointermove", (e) => {
    if (!activeDragId) return;
    const rect = stage.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    stops = stops.map((s) => (s.id === activeDragId ? { ...s, x, y } : s));
    render();
  });

  window.addEventListener("pointerup", () => {
    activeDragId = null;
  });

  harmonySelect.addEventListener("change", () => {
    mode = harmonySelect.value as HarmonyMode;
    stops = generateMeshStops(seed, mode);
    render();
  });

  grainToggle.addEventListener("change", () => {
    showGrain = grainToggle.checked;
    render();
  });

  randomizeBtn.addEventListener("click", () => {
    seed = Math.floor(1000 + Math.random() * 9000);
    stops = generateMeshStops(seed, mode);
    render();
  });

  const flashStatus = (msg: string) => {
    copyStatus.textContent = msg;
    window.setTimeout(() => {
      copyStatus.textContent = "";
    }, 1800);
  };

  copyCssBtn.addEventListener("click", async () => {
    await navigator.clipboard?.writeText(compileMeshCss(stops));
    flashStatus("CSS copied to clipboard!");
  });

  copySvgBtn.addEventListener("click", async () => {
    const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><path d="${generateBlobPath({ seed })}" fill="${stops[0]?.color ?? "#38bdf8"}" /></svg>`;
    await navigator.clipboard?.writeText(svgMarkup);
    flashStatus("SVG copied to clipboard!");
  });

  render();
}
