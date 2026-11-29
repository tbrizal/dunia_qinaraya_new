/** Konstanta yang disuntikkan Vite saat build (lihat vite.config.ts). */
declare const __ALLOW_UNREVIEWED__: boolean;
/** Persetujuan per paket dari content-approval.json: { "<id paket>": { reviewedBy, reviewedAt } }. */
declare const __APPROVALS__: Record<string, { reviewedBy: string; reviewedAt: string }>;
/** True bila paket yang bersangkutan disetujui. Dipakai agar paket yang tidak disetujui dibuang dari bundle produksi. */
declare const __BUNDLE_PANDUAN_DASAR__: boolean;
declare const __BUNDLE_IBADAH__: boolean;
declare const __BUNDLE_USTADZ__: boolean;
