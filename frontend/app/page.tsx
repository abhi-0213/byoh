"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Shield, Users, Calculator, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AuthCtaButton } from "@/components/auth/auth-cta-button";

const features = [
  {
    icon: Sparkles,
    title: "AI Home Advisor",
    description: "Get intelligent cost estimates, design recommendations, and construction guidance powered by AI.",
  },
  {
    icon: Users,
    title: "Verified Professionals",
    description: "Connect with background-verified vendors across 19+ home construction categories.",
  },
  {
    icon: Calculator,
    title: "Smart Budget Planning",
    description: "Track your budget, progress, and upcoming tasks across every stage of construction.",
  },
  {
    icon: Shield,
    title: "Trusted Marketplace",
    description: "Book vendors with confidence — reviews, ratings, and transparent pricing.",
  },
  {
    icon: Palette,
    title: "Design Visualization",
    description: "Visualize your dream home with AI-powered image generation (coming soon).",
  },
];

const steps = [
  { step: "01", title: "Create Your Project", description: "Enter plot details, budget, and construction stage." },
  { step: "02", title: "Get AI Recommendations", description: "Receive cost estimates and category-wise planning." },
  { step: "03", title: "Book Verified Vendors", description: "Browse professionals and send booking requests." },
  { step: "04", title: "Track Progress", description: "Monitor construction milestones and manage bookings." },
];

const categories = [
  "Flooring", "Painting", "Electrical", "Plumbing", "Kitchen",
  "Wardrobes", "Bathrooms", "Interior Design", "Solar", "Home Automation",
];

const testimonials = [
  {
    name: "Priya Sharma",
    city: "Mumbai",
    text: "BYOH helped me plan my 3BHK renovation within budget. The AI estimates were surprisingly accurate!",
    rating: 5,
  },
  {
    name: "Rahul Mehta",
    city: "Bangalore",
    text: "Found excellent vendors for electrical and plumbing work. The booking process was seamless.",
    rating: 5,
  },
  {
    name: "Anita Desai",
    city: "Pune",
    text: "Finally a platform that understands home construction in India. Not just another marketplace.",
    rating: 5,
  },
];

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="app-gradient min-h-screen">
        {/* Hero */}
        <section className="relative overflow-hidden px-4 pb-24 pt-32 sm:px-6">
          <div className="absolute inset-0 -z-10">
            <div className="absolute left-1/2 top-0 h-[600px] w-[800px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[120px]" />
          </div>
          <div className="mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300">
                <Sparkles className="h-4 w-4" />
                AI-Powered Home Construction Platform
              </span>
              <h1 className="mt-8 text-5xl font-bold leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
                Build Your{" "}
                <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                  Dream Home
                </span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-400">
                Design, estimate, plan and complete your home with AI guidance and verified professionals.
                Not a contractor marketplace — your personal construction advisor.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <AuthCtaButton label="Start Your Project" signedInHref="/projects/new" />
                <Link href="/categories">
                  <Button variant="secondary" size="lg">Explore Categories</Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white sm:text-4xl">Everything you need to build</h2>
              <p className="mt-4 text-gray-400">From planning to completion — one platform for your entire journey.</p>
            </div>
            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="glass rounded-2xl p-6"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/20 text-violet-400">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm text-gray-400">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section id="how-it-works" className="px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white sm:text-4xl">How it works</h2>
              <p className="mt-4 text-gray-400">Four simple steps to your dream home.</p>
            </div>
            <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((item, i) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15 }}
                  viewport={{ once: true }}
                  className="relative glass rounded-2xl p-6"
                >
                  <span className="text-4xl font-bold text-violet-500/30">{item.step}</span>
                  <h3 className="mt-4 text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-gray-400">{item.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories Preview */}
        <section id="categories" className="px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white sm:text-4xl">19+ Construction Categories</h2>
              <p className="mt-4 text-gray-400">Every aspect of your home, covered by verified professionals.</p>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-3">
              {categories.map((cat) => (
                <span
                  key={cat}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300 backdrop-blur-sm"
                >
                  {cat}
                </span>
              ))}
              <Link href="/categories">
                <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
                  View all →
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white sm:text-4xl">What homeowners say</h2>
            </div>
            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {testimonials.map((t, i) => (
                <motion.div
                  key={t.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="glass rounded-2xl p-6"
                >
                  <div className="flex gap-1 text-amber-400">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <span key={j}>★</span>
                    ))}
                  </div>
                  <p className="mt-4 text-gray-300">&ldquo;{t.text}&rdquo;</p>
                  <div className="mt-4">
                    <p className="font-semibold text-white">{t.name}</p>
                    <p className="text-sm text-gray-500">{t.city}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-4xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-600/20 to-indigo-600/20 p-12 text-center backdrop-blur-xl"
            >
              <h2 className="text-3xl font-bold text-white sm:text-4xl">
                Ready to build your dream home?
              </h2>
              <p className="mt-4 text-gray-300">
                Join thousands of homeowners planning smarter with BYOH.
              </p>
              <AuthCtaButton
                label="Get Started Free"
                signedInHref="/projects/new"
                className="mt-8"
              />
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
