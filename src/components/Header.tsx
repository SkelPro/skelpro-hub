import Link from "next/link";
import { getSession } from "@/lib/session";
import { SkullMark } from "./Icons";
import { ThemeToggle } from "./ThemeToggle";

export async function Header() {
  const session = await getSession();
  return (
    <header className="site-header">
      <div className="wrap site-header__inner">
        <Link href="/" className="brand" aria-label="SkelPro Hub home">
          <SkullMark size={26} className="brand__mark" />
          SkelPro
          <span className="brand__hub">hub</span>
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/search" className="nav__link">
            Templates
          </Link>
          <Link href="/docs" className="nav__link">
            Docs
          </Link>
          {session ? (
            <Link href={`/@${session.login}`} title={`@${session.login}`} className="nav__link">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="avatar" src={session.avatar} alt={`@${session.login}`} width={30} height={30} />
            </Link>
          ) : (
            <Link href="/signin" className="btn btn--sm" style={{ margin: "0 6px" }}>
              Sign in
            </Link>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
