import type { Approval } from "../../../config/contentApproval.ts";
import { withApproval } from "../../../config/contentApproval.ts";
import { registerLearningContent } from "../../learning.ts";
import { DRAFT_LEARNING_CONTENT } from "../learning.ts";

/** Paket "panduan-dasar": mengenal masjid, adab di masjid, dan mengenal waktu salat. */
export function registerPanduanDasar(approval?: Approval): void {
  registerLearningContent(DRAFT_LEARNING_CONTENT.map((c) => withApproval(c, approval)));
}
