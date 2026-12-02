import Link from "next/link";
import type { TemplateEntry } from "@/lib/types";
import { templatePath, timeAgo } from "@/lib/urls";
import { ArrowIcon, BoneIcon, BranchIcon, LockIcon } from "./Icons";

export function TemplateCard({ entry, showOwner = true }: { entry: TemplateEntry; showOwner?: boolean }) {
  const b = entry.branches[0];
  const locked = entry.visibility === "private";
  const extraBranches = entry.branches.length - 1;
  return (
    <Link href={templatePath(entry)} className="card">
      <div className="card__top">
        <span className="card__owner">
          {showOwner ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://github.com/${entry.owner}.png?size=40`} alt="" width={20} height={20} />@{entry.owner}
            </>
          ) : (
            entry.repo
          )}
        </span>
        <div className="tags">
          {locked && (
            <span className="tag tag--red">
              <LockIcon size={11} /> private
            </span>
          )}
          {!locked && extraBranches > 0 && (
            <span className="tag">
              <BranchIcon size={11} /> {extraBranches + 1}
            </span>
          )}
          {!locked && b.version && <span className="tag">v{b.version}</span>}
        </div>
      </div>
      <div className="card__body">
        <h3 className="card__name">{entry.name}</h3>
        <p className="card__desc">{locked ? "Kept in the closet. Unlock it with a passcode from the author." : b.description}</p>
      </div>
      <div className="card__foot">
        <span>
          {!locked && b.variables.length > 0 ? `${b.variables.length} variables · ` : ""}
          {timeAgo(b.updatedAt)}
        </span>
        <ArrowIcon size={15} className="card__arrow" />
      </div>
    </Link>
  );
}

/** A skeleton-loader card: an empty slot inviting authors to publish. */
export function GhostCard() {
  return (
    <Link href="/signin" className="card card--ghost">
      <div className="card__top">
        <span className="card__owner">
          <BoneIcon size={16} className="red" /> Empty slot
        </span>
      </div>
      <div className="card__body" style={{ gap: 10 }}>
        <span className="bone" style={{ width: "55%", height: 14 }} />
        <span className="bone" style={{ width: "90%" }} />
        <span className="bone" style={{ width: "70%" }} />
      </div>
      <div className="card__foot">
        <span>Your skeleton here</span>
        <ArrowIcon size={15} className="card__arrow" />
      </div>
    </Link>
  );
}
