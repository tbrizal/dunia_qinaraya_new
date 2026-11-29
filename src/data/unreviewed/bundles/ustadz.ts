import type { Approval } from "../../../config/contentApproval.ts";
import { withApproval } from "../../../config/contentApproval.ts";
import { registerDialogueContent } from "../../dialogues.ts";
import { registerQuests } from "../../quests.ts";
import { DRAFT_QUESTS } from "../quests.ts";
import { USTADZ_DRAFT_ENTRIES, USTADZ_DRAFT_NODES } from "../ustadzDialogue.ts";

/** Paket "ustadz": tiga quest pembelajaran Islami dan dialog materi Ustadz Harun. Butuh paket panduan-dasar dan ibadah. */
export function registerUstadz(approval?: Approval): void {
  registerQuests(Object.fromEntries(Object.entries(DRAFT_QUESTS).map(([id, q]) => [id, withApproval(q, approval)])));
  registerDialogueContent(
    "ustadz-harun",
    USTADZ_DRAFT_ENTRIES.map((e) => withApproval(e, approval)),
    USTADZ_DRAFT_NODES,
  );
}
