import Link from "next/link";
import { CalendarCheck, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";

export function MobileCtaBar() {
  return (
    <nav
      aria-label="Quick actions"
      data-slot="mobile-cta-bar"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-3 border-t bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <Button asChild variant="accent">
        <Link href="/#booking">
          <CalendarCheck aria-hidden />
          Book Now
        </Link>
      </Button>
      <Button asChild>
        <a href={buildGeneralWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden />
          WhatsApp
        </a>
      </Button>
    </nav>
  );
}
