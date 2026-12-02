import Link from "next/link";
import { SkullIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <section className="wrap center-page">
      <span className="icon-badge">
        <SkullIcon size={28} />
      </span>
      <span className="eyebrow">404</span>
      <h1 className="page-title">Nothing here but dust</h1>
      <p className="lede">This skeleton was moved, renamed or buried. Its branch may be gone too.</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <Link href="/search" className="btn">
          Browse skeletons
        </Link>
        <Link href="/" className="btn btn--outline">
          Back home
        </Link>
      </div>
    </section>
  );
}
