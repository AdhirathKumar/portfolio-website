import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { profile } from "../data/site";
import Monogram from "./Monogram";
import { hasPublishedPosts } from "../lib/posts";

const navLinks = [
  { label: "Home", to: "/", end: true },
  { label: "Projects", to: "/projects" },
  // "Writing" appears once a post is published
  ...(hasPublishedPosts ? [{ label: "Writing", to: "/blog" }] : []),
  { label: "About", to: "/about" },
];

export default function Navbar() {
  const { pathname } = useLocation();
  // The menu remembers the path it was opened on, so navigating closes it without an effect.
  const [openedOn, setOpenedOn] = useState(null);
  const mobileOpen = openedOn === pathname;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-1.5 text-[15px] transition-colors duration-200 ${
      isActive ? "bg-oat text-ink" : "text-ink-muted hover:bg-cream hover:text-ink"
    }`;

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-colors duration-300 ${
        scrolled || mobileOpen ? "border-line bg-ivory/85 backdrop-blur-md" : "border-transparent bg-ivory"
      }`}
    >
      <nav className="page-container flex h-16 items-center justify-between" aria-label="Main">
        <Link to="/" className="flex items-center gap-2.5 text-ink">
          <Monogram />
          <span className="text-[15px] font-semibold tracking-tight">{profile.shortName}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ label, to, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              {label}
            </NavLink>
          ))}
        </div>

        <Link to="/contact" className="btn-primary hidden !px-4 !py-2 !text-sm md:inline-flex">
          Get in touch
        </Link>

        <button
          className="-mr-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-cream md:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setOpenedOn(mobileOpen ? null : pathname)}
        >
          <span className="material-symbols-outlined text-[24px]">{mobileOpen ? "close" : "menu"}</span>
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-line bg-ivory md:hidden">
          <div className="page-container flex flex-col gap-1 py-4">
            {navLinks.map(({ label, to, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-lg ${isActive ? "bg-oat text-ink" : "text-ink-muted hover:bg-cream"}`
                }
              >
                {label}
              </NavLink>
            ))}
            <Link to="/contact" className="btn-primary mt-3 w-full">
              Get in touch
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
