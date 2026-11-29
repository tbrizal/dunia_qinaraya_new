import type { Approval } from "../../../config/contentApproval.ts";
import { withApproval } from "../../../config/contentApproval.ts";
import { registerActivities } from "../../activities.ts";
import { registerLearningContent } from "../../learning.ts";
import { registerWorshipGuide } from "../../worship.ts";
import { DRAFT_ACTIVITIES } from "../activities.ts";
import { buildWorshipGuide } from "../ibadahGuide.ts";
import { buildGuideLearning } from "../ibadahLearning.ts";

/**
 * Paket "ibadah": panduan wudu dan salat (bacaan Arab, langkah, rukun dan sunah), aktivitas 3D wudu dan salat,
 * serta materi bacanya. Panduan sendiri tidak punya status; persetujuan paket berlaku untuk seluruhnya.
 */
export function registerIbadah(approval?: Approval): void {
  registerLearningContent(buildGuideLearning().map((c) => withApproval(c, approval)));
  registerActivities(DRAFT_ACTIVITIES.map((a) => withApproval(a, approval)));
  registerWorshipGuide(buildWorshipGuide());
}
