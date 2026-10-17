import { BadgeCheck, Clock, PlaneLanding, ReceiptText } from "lucide-react";

import { siteConfig } from "@/config/site";

const items = [
  ...(siteConfig.licensed ? [{ icon: BadgeCheck, title: "Licensed operator" }] : []),
  { icon: ReceiptText, title: "Fixed price confirmed before you book" },
  { icon: Clock, title: "Open 24 hours a day" },
  { icon: PlaneLanding, title: "Flight monitoring on airport pickups" },
];

export function TrustBar() {
  return (
    <section aria-label="Why book with us" className="border-b bg-card">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-5 px-4 py-6 sm:px-6 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-0 lg:divide-x lg:px-8">
        {items.map(({ icon: Icon, title }) => (
          <li key={title} className="flex gap-3 lg:px-6 lg:first:pl-0 lg:last:pr-0">
            <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span className="text-sm font-medium">{title}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
