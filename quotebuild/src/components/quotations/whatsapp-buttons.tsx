import { MessageCircle, BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";

export function WhatsAppShareButton({ href }: { href: string }) {
  return (
    <Button asChild variant="outline" className="gap-2">
      <a href={href} target="_blank" rel="noopener noreferrer">
        <MessageCircle className="size-4" />
        Share on WhatsApp
      </a>
    </Button>
  );
}

export function PaymentReminderButton({ href }: { href: string }) {
  return (
    <Button asChild variant="outline" className="gap-2">
      <a href={href} target="_blank" rel="noopener noreferrer">
        <BellRing className="size-4" />
        Send Payment Reminder
      </a>
    </Button>
  );
}
