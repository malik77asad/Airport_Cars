import { CallButton, WhatsAppButton } from "@/components/cta-buttons";

/*
 * Fixed to the bottom on phones. The footer that follows it reserves the bar's height (see
 * globals.css), so no content ends up hidden underneath.
 */
export function MobileCtaBar() {
  return (
    <nav
      aria-label="Quick actions"
      data-slot="mobile-cta-bar"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-4 border-t bg-background px-gutter pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <CallButton className="h-12 w-full justify-center" />
      <WhatsAppButton className="h-12 w-full justify-center" />
    </nav>
  );
}
