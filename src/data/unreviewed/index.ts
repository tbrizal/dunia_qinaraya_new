import type { ApprovalMap } from "../../config/contentApproval.ts";
import { registerIbadah } from "./bundles/ibadah.ts";
import { registerPanduanDasar } from "./bundles/panduanDasar.ts";
import { registerUstadz } from "./bundles/ustadz.ts";

/**
 * Mendaftarkan SELURUH paket konten agama yang belum (atau sudah) ditinjau. Dipakai pada development dan
 * build uji (src/main.tsx), dan oleh test. Paket yang tercantum di `approvals` diberi status approved.
 * Di build produksi modul ini tidak ikut terbundel; produksi hanya memuat paket yang disetujui satu per satu.
 */
export function registerUnreviewedContent(approvals: ApprovalMap = {}): void {
  registerPanduanDasar(approvals["panduan-dasar"]);
  registerIbadah(approvals.ibadah);
  registerUstadz(approvals.ustadz);
}
