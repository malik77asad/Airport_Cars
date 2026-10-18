import Link from "next/link";
import { MessageCircle } from "lucide-react";

import { Button, ButtonArrow } from "@/components/ui/button";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";

/* Fixed to the bottom on phones; the body reserves its height (see the layout) so nothing is hidden. */
export function MobileCtaBar() {
  return (
    <nav
      aria-label="Quick actions"
      data-slot="mobile-cta-bar"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-4 border-t border-white/10 bg-brand-navy px-gutter pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] on-dark md:hidden"
    >
      <Button asChild variant="accent">
        <Link href="/#booking">
          Get a price
          <ButtonArrow />
        </Link>
      </Button>
      <Button asChild variant="outline-light">
        <a href={buildGeneralWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden />
          WhatsApp
        </a>
      </Button>
    </nav>
  );
}
