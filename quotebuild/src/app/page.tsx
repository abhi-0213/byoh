import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  FileText,
  IndianRupee,
  MessageCircleMore,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: FileText,
    title: "Professional quotations",
    description:
      "Build itemised quotations with automatic totals, tax and discounts in under two minutes.",
  },
  {
    icon: MessageCircleMore,
    title: "Share on WhatsApp",
    description:
      "Send a secure link straight to your customer's WhatsApp — no app install required on their side.",
  },
  {
    icon: Users,
    title: "Customer history",
    description:
      "See every quotation, payment and outstanding balance for each customer in one place.",
  },
  {
    icon: IndianRupee,
    title: "Payment tracking",
    description:
      "Record payments as they come in and always know exactly what's outstanding.",
  },
];

export default async function Home() {
  const { userId } = await auth();
  if (userId) {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex h-16 items-center justify-between border-b px-4 md:px-8">
        <div className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <FileText className="size-4.5" />
          </span>
          QuoteBuild
        </div>
        <Button asChild size="sm">
          <Link href="/login">Sign in</Link>
        </Button>
      </header>

      <main className="flex-1">
        <section className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 py-20 text-center md:py-28">
          <span className="rounded-full border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            Built for contractors &amp; service businesses in India
          </span>
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            Quotations your customers approve
            <br className="hidden md:block" /> faster.
          </h1>
          <p className="max-w-xl text-base text-muted-foreground md:text-lg">
            Create professional quotations, share them over WhatsApp, and
            track every rupee of payment — all from your phone.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="gap-2">
              <Link href="/login">
                Get started free
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </section>

        <section className="border-t bg-muted/30 py-16 md:py-20">
          <div className="mx-auto grid max-w-5xl gap-6 px-4 sm:grid-cols-2 md:grid-cols-4">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="flex flex-col gap-3 rounded-xl border bg-background p-5"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon className="size-4.5" />
                </span>
                <h3 className="text-sm font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t px-4 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} QuoteBuild. Made for Indian contractors.
      </footer>
    </div>
  );
}
