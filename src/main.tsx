import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./app/App";
import { bootstrapGame } from "./stores/persistence";

/**
 * Memuat konten agama sesuai kebijakan build:
 * - development atau build uji: semua paket (status asli; yang tercantum di content-approval.json berstatus approved);
 * - produksi: HANYA paket yang disetujui di content-approval.json.
 * Nilai __BUNDLE_*__ adalah konstanta saat build, sehingga paket yang tidak disetujui (beserta teksnya)
 * dibuang dari bundle produksi.
 */
async function loadReligiousContent(): Promise<void> {
  if (__ALLOW_UNREVIEWED__) {
    const { registerUnreviewedContent } = await import("./data/unreviewed");
    registerUnreviewedContent(__APPROVALS__);
    return;
  }
  if (__BUNDLE_PANDUAN_DASAR__) {
    const m = await import("./data/unreviewed/bundles/panduanDasar");
    m.registerPanduanDasar(__APPROVALS__["panduan-dasar"]);
  }
  if (__BUNDLE_IBADAH__) {
    const m = await import("./data/unreviewed/bundles/ibadah");
    m.registerIbadah(__APPROVALS__.ibadah);
  }
  if (__BUNDLE_USTADZ__) {
    const m = await import("./data/unreviewed/bundles/ustadz");
    m.registerUstadz(__APPROVALS__.ustadz);
  }
}

async function boot(): Promise<void> {
  await loadReligiousContent();

  // Muat save (atau mulai game baru) sebelum render pertama agar semua store sudah terisi.
  bootstrapGame();

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void boot();
