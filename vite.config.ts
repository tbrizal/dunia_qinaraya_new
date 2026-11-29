import { readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { BUNDLE_IDS, parseApprovals } from "./src/config/contentApproval";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");

  /**
   * Konten agama berstatus draft atau needs-review hanya boleh tampil di:
   * 1. mode development, atau
   * 2. build uji yang sengaja menyalakan VITE_SHOW_UNREVIEWED_CONTENT=true.
   * Deploy Production di Vercel (VERCEL_ENV=production) selalu menolak saklar ini.
   */
  const stagingSwitch = env.VITE_SHOW_UNREVIEWED_CONTENT === "true" && process.env.VERCEL_ENV !== "production";
  const allowUnreviewed = mode !== "production" || stagingSwitch;

  /**
   * Persetujuan konten dibaca dari content-approval.json (atau berkas yang ditunjuk QINARAYA_APPROVAL_FILE,
   * dipakai test). Format yang salah menghentikan build agar tidak ada konten yang bocor atau hilang diam-diam.
   */
  const approvalFile = process.env.QINARAYA_APPROVAL_FILE ?? "content-approval.json";
  const { approved, errors } = parseApprovals(JSON.parse(readFileSync(approvalFile, "utf8")));
  if (errors.length > 0) throw new Error(`content-approval.json tidak valid:\n- ${errors.join("\n- ")}`);

  const bundleFlags = Object.fromEntries(
    BUNDLE_IDS.map((id) => [`__BUNDLE_${id.replace(/-/g, "_").toUpperCase()}__`, JSON.stringify(approved[id] !== undefined)]),
  );

  return {
    plugins: [react(), tailwindcss()],
    define: {
      __ALLOW_UNREVIEWED__: JSON.stringify(allowUnreviewed),
      __APPROVALS__: JSON.stringify(approved),
      ...bundleFlags,
    },
    build: {
      // Library 3D memang besar; ambang dinaikkan agar peringatan tidak menyesatkan.
      chunkSizeWarningLimit: 1100,
      rollupOptions: {
        output: {
          // Pisahkan library 3D agar kode game kecil dan cache browser efisien.
          manualChunks(id) {
            if (id.includes("node_modules/three/")) return "three";
            if (id.includes("@react-three")) return "r3f";
          },
        },
      },
    },
  };
});
