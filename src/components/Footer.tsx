import Link from "next/link";
import { SkullMark } from "./Icons";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__inner">
        <div className="site-footer__brand">
          <span className="brand" style={{ color: "var(--ink)" }}>
            <SkullMark size={22} className="brand__mark" /> SkelPro
          </span>
          <span>No skeletons in our closet: templates live in their authors&rsquo; repos.</span>
        </div>
        <nav className="site-footer__links" aria-label="Footer">
          <Link href="/search">Templates</Link>
          <Link href="/docs">Docs</Link>
          <a href="https://github.com/SkelPro/skelpro">GitHub</a>
          <a href="https://www.npmjs.com/package/skelpro">npm</a>
        </nav>
      </div>
    </footer>
  );
}
