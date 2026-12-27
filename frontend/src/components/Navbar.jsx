import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { profile } from "../data/site";
import Monogram from "./Monogram";
import ThemeToggle from "./ThemeToggle";
import { hasPublishedPosts } from "../lib/posts";

const navLinks = [
  { label: "Work", to: "/projects" },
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

  // Active page: a short signal-coloured rule under the link, like a selected channel.
  const linkClass = ({ isActive }) =>
    `relative px-3 py-2 text-[15px] transition-colors duration-150 after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:origin-left after:bg-signal after:transition-transform after:duration-300 after:ease-out ${
      isActive ? "text-ink after:scale-x-100" : "text-ink-muted hover:text-ink after:scale-x-0"
    }`;

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-colors duration-300 ${
        scrolled || mobileOpen ? "border-line bg-paper/90 backdrop-blur-md" : "border-transparent bg-paper"
      }`}
    >
      <nav className="page-container flex h-16 items-center justify-between" aria-label="Main">
        <Link to="/" className="flex items-center gap-2.5 text-ink" aria-label={`${profile.name}, home`}>
          <Monogram />
          <span className="text-[15px] font-semibold [font-stretch:112%]">{profile.shortName}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ label, to }) => (
            <NavLink key={to} to={to} className={linkClass}>
              {label}
            </NavLink>
          ))}
          <ThemeToggle className="ml-2" />
          <Link to="/contact" className="btn-primary ml-2 py-2 text-sm">
            Get in touch
          </Link>
        </div>

        <div className="-mr-2 flex items-center md:hidden">
          <ThemeToggle />
          <button
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-ink hover:bg-well"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setOpenedOn(mobileOpen ? null : pathname)}
          >
            <span className="material-symbols-outlined text-[24px]">{mobileOpen ? "close" : "menu"}</span>
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div id="mobile-menu" className="border-t border-line bg-paper md:hidden">
          <div className="page-container flex flex-col py-3">
            {[{ label: "Home", to: "/", end: true }, ...navLinks].map(({ label, to, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `border-b border-line py-3.5 text-xl font-semibold [font-stretch:115%] ${
                    isActive ? "text-signal" : "text-ink"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
            <Link to="/contact" className="btn-primary mt-4 w-full py-3">
              Get in touch
            </Link>
          </div>
        </div>
      )}
      <span aria-hidden="true" className="scroll-progress absolute inset-x-0 -bottom-px h-0.5 bg-signal" />
    </header>
  );
}
