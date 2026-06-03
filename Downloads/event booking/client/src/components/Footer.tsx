import { useLocation } from "wouter";
import {
  Music,
  Instagram,
  Twitter,
  Facebook,
  Youtube,
  Heart,
} from "lucide-react";

interface FooterLink {
  label: string;
  path: string;
}

const eventsLinks: FooterLink[] = [
  { label: "Browse Events", path: "/events" },
  { label: "My Bookings", path: "/dashboard" },
];

const supportLinks: FooterLink[] = [
  { label: "Help Center", path: "#help" },
  { label: "Contact Us", path: "#contact" },
];

const legalLinks: FooterLink[] = [
  { label: "Terms of Service", path: "#terms" },
  { label: "Privacy Policy", path: "#privacy" },
];

const socialIcons = [
  { Icon: Instagram, label: "Instagram", href: "#" },
  { Icon: Twitter, label: "Twitter", href: "#" },
  { Icon: Facebook, label: "Facebook", href: "#" },
  { Icon: Youtube, label: "YouTube", href: "#" },
];

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: FooterLink[];
}) {
  const [, setLocation] = useLocation();

  return (
    <div>
      <h4
        className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4"
        style={{ fontFamily: "'Space Mono', monospace" }}
      >
        {title}
      </h4>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            <button
              onClick={() => {
                if (link.path.startsWith("#")) {
                  const el = document.querySelector(link.path);
                  el?.scrollIntoView({ behavior: "smooth" });
                } else {
                  setLocation(link.path);
                }
              }}
              className="text-sm text-gray-500 hover:text-purple-400 transition-colors"
            >
              {link.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-black border-t border-white/5">
      {/* Top gradient line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Brand column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 shadow-lg shadow-purple-500/20">
                <Music className="h-5 w-5 text-white" />
              </div>
              <span
                className="text-lg font-bold tracking-wider neon-glow"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                PULSE
              </span>
            </div>
            <p className="text-sm text-gray-500 max-w-xs leading-relaxed mb-6">
              Experience the future of live events. Book your spot at the
              most electrifying DJ performances and music festivals.
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-3">
              {socialIcons.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex items-center justify-center h-9 w-9 rounded-lg border border-white/10 bg-white/5 text-gray-500 hover:text-purple-400 hover:border-purple-500/30 hover:bg-purple-500/10 transition-all"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Events */}
          <FooterLinkGroup title="Events" links={eventsLinks} />

          {/* Support */}
          <FooterLinkGroup title="Support" links={supportLinks} />

          {/* Legal */}
          <FooterLinkGroup title="Legal" links={legalLinks} />
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-white/5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-600 flex items-center gap-1">
              © {currentYear} PULSE. All rights reserved. Built with{" "}
              <Heart className="h-3 w-3 text-purple-500 fill-purple-500 inline" />{" "}
              for music lovers.
            </p>
            <div className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-gray-600">All systems operational</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
