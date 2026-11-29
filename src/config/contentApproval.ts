/**
 * Persetujuan konten agama per paket. Satu-satunya sumber kebenaran adalah content-approval.json
 * di akar proyek: nama peninjau dan tanggal tinjauan. Paket yang disetujui ikut build produksi.
 * Berkas ini murni (tanpa DOM) agar dipakai juga oleh vite.config.ts dan test.
 */

export const BUNDLE_IDS = ["panduan-dasar", "ibadah", "ustadz"] as const;
export type BundleId = (typeof BUNDLE_IDS)[number];

export interface Approval {
  reviewedBy: string;
  reviewedAt: string;
}

/** Penjelasan paket untuk dokumen peninjau. */
export const BUNDLE_INFO: Record<BundleId, { title: string; contains: string }> = {
  "panduan-dasar": { title: "Panduan dasar", contains: "Mengenal masjid, adab di masjid, dan mengenal waktu salat." },
  ibadah: {
    title: "Panduan wudu dan salat",
    contains: "Panduan sumber (bacaan Arab, langkah, rukun dan sunah), animasi 3D wudu dan salat, materi rukun, pembatal wudu, rakaat, sunah, dan sumber.",
  },
  ustadz: { title: "Ustadz Harun dan quest pembelajaran", contains: "Tiga quest pembelajaran Islami dan dialog materinya." },
};

/** Paket yang harus ikut disetujui agar paket ini berfungsi (quest merujuk materi di paket lain). */
export const BUNDLE_DEPENDENCIES: Record<BundleId, readonly BundleId[]> = {
  "panduan-dasar": [],
  ibadah: [],
  ustadz: ["panduan-dasar", "ibadah"],
};

export type ApprovalMap = Partial<Record<BundleId, Approval>>;

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function validDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

export interface ParsedApprovals {
  approved: ApprovalMap;
  /** Kesalahan format atau konsistensi. Build harus berhenti bila tidak kosong. */
  errors: string[];
}

/**
 * Membaca isi content-approval.json. Paket dianggap disetujui hanya bila reviewedBy dan reviewedAt
 * sama-sama terisi dengan benar. Kolom setengah terisi, tanggal tidak valid, id paket asing, atau paket yang
 * disetujui tanpa paket yang dibutuhkannya dianggap kesalahan.
 */
export function parseApprovals(raw: unknown): ParsedApprovals {
  const errors: string[] = [];
  const approved: ApprovalMap = {};
  const bundles = typeof raw === "object" && raw !== null && "bundles" in raw ? (raw as { bundles: unknown }).bundles : undefined;
  if (typeof bundles !== "object" || bundles === null || Array.isArray(bundles)) {
    return { approved, errors: ['content-approval.json harus memuat objek "bundles"'] };
  }

  for (const [id, entry] of Object.entries(bundles as Record<string, unknown>)) {
    if (!(BUNDLE_IDS as readonly string[]).includes(id)) {
      errors.push(`Paket tidak dikenal: "${id}" (yang ada: ${BUNDLE_IDS.join(", ")})`);
      continue;
    }
    const e = typeof entry === "object" && entry !== null ? (entry as Record<string, unknown>) : {};
    const by = typeof e.reviewedBy === "string" ? e.reviewedBy.trim() : "";
    const at = typeof e.reviewedAt === "string" ? e.reviewedAt.trim() : "";
    if (!by && !at) continue; // belum disetujui
    if (!by || !at) {
      errors.push(`Paket "${id}": reviewedBy dan reviewedAt harus diisi keduanya (atau keduanya dikosongkan)`);
      continue;
    }
    if (by.length < 3) errors.push(`Paket "${id}": nama peninjau terlalu pendek`);
    if (!validDate(at)) errors.push(`Paket "${id}": tanggal tinjauan harus berformat YYYY-MM-DD yang valid (isi: "${at}")`);
    else if (by.length >= 3) approved[id as BundleId] = { reviewedBy: by, reviewedAt: at };
  }

  for (const id of Object.keys(approved) as BundleId[]) {
    for (const need of BUNDLE_DEPENDENCIES[id]) {
      if (!approved[need]) errors.push(`Paket "${id}" membutuhkan paket "${need}" yang belum disetujui (quest merujuk materinya)`);
    }
  }
  return { approved, errors };
}

/** Menerapkan persetujuan paket pada sebuah butir konten. Tanpa persetujuan, butir dikembalikan apa adanya. */
export function withApproval<T extends { reviewStatus?: string }>(item: T, approval: Approval | undefined): T {
  if (!approval) return item;
  return { ...item, reviewStatus: "approved", reviewedBy: approval.reviewedBy, reviewedAt: approval.reviewedAt };
}
