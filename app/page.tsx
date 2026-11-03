"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  X,
} from "lucide-react";

const navLinks = ["Features", "How it works", "Plans", "Contact"];

const features = [
  {
    title: "Parent Dashboard",
    description:
      "Monitor each child, see active routes, and keep track of transport schedules from one place.",
    icon: MapPin,
  },
  {
    title: "Children & Schedule Tracking",
    description:
      "View pickup and drop-off timing, ongoing route updates, and daily transport details for every child.",
    icon: CalendarDays,
  },
  {
    title: "Routes & Drivers",
    description:
      "Manage route assignments, driver records, and transport activity with a simple admin workflow.",
    icon: Truck,
  },
  {
    title: "Smart Alerts",
    description:
      "Receive timely schedule changes, route notices, and important updates directly in the parent portal.",
    icon: Bell,
  },
  {
    title: "Guardian Management",
    description:
      "Add trusted guardians, review requests, and keep emergency and family contacts organized.",
    icon: Users,
  },
  {
    title: "Subscriptions & Plans",
    description:
      "Review available plans, manage subscriptions, and keep transport access aligned with each family profile.",
    icon: CreditCard,
  },
];

const steps = [
  {
    title: "Create Account",
    description: "Register a parent or admin account and complete the profile setup.",
    icon: Users,
  },
  {
    title: "Add Child Details",
    description: "Enter child information, guardians, and preferred route preferences.",
    icon: CalendarDays,
  },
  {
    title: "Choose a Plan",
    description: "Select the transport package that matches the family or student needs.",
    icon: CreditCard,
  },
  {
    title: "Track Daily Commutes",
    description: "Follow the route, get updates, and stay informed throughout the school day.",
    icon: Truck,
  },
];

const plans = [
  {
    name: "Basic",
    price: "PKR 3,000/mo",
    note: "1 Child Enrollment",
    items: ["1 Child Enrollment", "Daily Route Updates", "Parent Alerts"],
    featured: false,
  },
  {
    name: "Standard",
    price: "PKR 5,000/mo",
    note: "2 Children Enrollment",
    items: ["2 Children Enrollment", "Route Tracking Access", "Guardian Access", "Priority Updates"],
    featured: true,
  },
  {
    name: "Premium",
    price: "PKR 7,500/mo",
    note: "Up to 4 Children",
    items: ["Up to 4 Children", "Flexible Schedule Review", "High Priority Alerts", "Admin Support"],
    featured: false,
  },
  {
    name: "Free Trial",
    price: "PKR 0/mo",
    note: "7 Day Free Trial",
    items: ["1 Child Enrollment", "Basic Transport Tracking", "Email Support"],
    featured: false,
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="bg-primary-dark text-white">
      <header id="home" className="sticky top-0 z-40 border-b border-white/10 bg-primary-dark/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/#home"
            onClick={(event) => {
              if (window.location.pathname === "/") {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="text-lg font-semibold tracking-tight text-white"
          >
            VanGo <span className="font-bold text-primary">Plus</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase().replace(/\s+/g, "-")}`}
                className="text-sm font-medium text-white transition hover:text-primary-fixed-dim"
              >
                {link}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-4 md:flex">
            <Link href="/login" className="text-sm font-medium text-white hover:text-primary-fixed-dim">
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-card)] transition hover:bg-[#2563a0]"
            >
              Get Started
            </Link>
          </div>
          <button
            type="button"
            className="inline-flex items-center rounded-full border border-white/20 bg-primary-dark p-2 text-white shadow-[var(--shadow-card)] transition hover:bg-primary md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <ArrowRight className="h-5 w-5 rotate-90" />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-white/10 bg-primary-dark px-4 py-4 shadow-sm shadow-primary-dark/5 md:hidden">
            <div className="space-y-3">
              {navLinks.map((link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase().replace(/\s+/g, "-")}`}
                  className="block rounded-2xl px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  {link}
                </a>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-3">
              <Link href="/login" className="rounded-2xl px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10">
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-primary px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#2563a0]"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      <section className="relative overflow-hidden bg-gradient-to-r from-primary-dark via-primary-dark to-primary px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="max-w-2xl space-y-8">
            <div className="space-y-6">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Safe school transport, managed in one place
              </h1>
              <p className="text-base leading-8 text-primary-fixed-dim sm:text-lg">
                VanGo Plus helps parents track rides, manage subscriptions, and keep kids safe with real-time intelligence.
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-dark/10 transition hover:bg-[#2563a0]"
              >
                Create Parent Account
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center rounded-full border border-white/30 bg-transparent px-6 py-3 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10"
              >
                See Demo
              </a>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-3 text-foreground">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Truck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">ETA</p>
                    <p className="text-lg font-semibold text-foreground">5 mins</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-3 text-foreground">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-fixed text-primary">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">Driver</p>
                    <p className="text-lg font-semibold text-foreground">Ahmed</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative mx-auto flex max-w-xl items-center justify-center">
            <div className="absolute -left-10 top-8 h-36 w-36 rounded-full bg-primary-fixed/80 blur-3xl" />
            <div className="relative w-full overflow-hidden rounded-[2rem] border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
              <div className="absolute right-6 top-6 rounded-3xl bg-primary text-white px-4 py-3 text-sm shadow-lg shadow-primary/20">
                <p className="font-semibold">Current Status</p>
                <p className="text-primary/80">On Route to Home</p>
              </div>
              <div className="space-y-6">
                <div className="rounded-[1.25rem] border border-border bg-background p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.25em] text-muted">Route</p>
                      <p className="text-xl font-semibold text-foreground">C-12 Downtown</p>
                    </div>
                    <div className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-on-surface-variant ring-1 ring-border">
                      Live
                    </div>
                  </div>
                  <div className="mt-4 rounded-3xl bg-gradient-to-br from-primary to-primary-dark p-4 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-primary-fixed">ETA at pickup</p>
                        <p className="text-2xl font-semibold">07:15 AM</p>
                      </div>
                      <div className="rounded-3xl bg-white/10 px-3 py-1 text-xs">On Track</div>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-border bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-fixed text-primary">
                        <Sparkles className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm text-muted">Students on board</p>
                        <p className="text-xl font-semibold text-foreground">24/26</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-3xl border border-border bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                        <ShieldCheck className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm text-muted">Next stop</p>
                        <p className="text-xl font-semibold text-foreground">School Gate</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[1.75rem] bg-primary-dark p-4 text-white shadow-inner">
                  <div className="flex items-center justify-between text-sm text-primary-fixed-dim">
                    <span>Route map</span>
                    <span>15 min</span>
                  </div>
                  <div className="mt-4 h-52 rounded-[1.5rem] bg-[radial-gradient(circle_at_top,_rgba(0,92,155,0.22),_transparent_32%),linear-gradient(180deg,#1b3a5c_0%,#1b3a5c_100%)] p-4">
                    <div className="relative h-full rounded-[1.25rem] border border-white/20 bg-primary-dark/70 p-4">
                      <div className="h-full w-full rounded-[1rem] bg-[linear-gradient(135deg,_rgba(0,92,155,0.15),_rgba(0,92,155,0.02))] p-4">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-primary-dark/80 text-primary-fixed-dim">A</span>
                          <span className="rounded-full bg-primary-dark/80 px-3 py-1 text-xs uppercase tracking-[0.2em] text-primary-fixed-dim">On time</span>
                        </div>
                        <div className="mt-6 space-y-3 text-xs text-primary-fixed-dim">
                          <p>Pickup: 07:15 AM</p>
                          <p>Drop-off: 08:20 AM</p>
                        </div>
                        <div className="absolute bottom-6 left-4 flex items-center gap-2 rounded-2xl bg-primary-dark/80 px-3 py-2 text-xs text-primary-fixed shadow-lg shadow-primary-dark/20">
                          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                          Live route tracking
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-t border-white/10 bg-primary-dark px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-fixed-dim">Built for Peace of Mind</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            We've reimagined school transportation from the ground up.
          </h2>
          <p className="mt-4 text-base leading-8 text-primary-fixed-dim sm:text-lg">
            Prioritizing safety, transparency, and simplicity for modern families and fleet operators.
          </p>
        </div>
        <div className="mx-auto mt-12 grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="rounded-[2rem] border border-border bg-surface p-8 shadow-[var(--shadow-card)] transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary hover:shadow-[var(--shadow-card-hover)]"
              >
                <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-4 text-sm leading-7 text-on-surface-variant">{feature.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="how-it-works" className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-fixed-dim">How it works</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            A simple transport workflow for parents and school teams
          </h2>
          <p className="mt-4 text-base leading-8 text-primary-fixed-dim sm:text-lg">
            VanGo Plus keeps student transport organized from account setup to daily updates with a clear and transparent process.
          </p>
        </div>
        <div className="mx-auto mt-12 grid gap-6 md:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="group rounded-[2rem] border border-border bg-surface p-6 text-center shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">Step {index + 1}</p>
                <h3 className="mt-4 text-xl font-semibold text-foreground">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-on-surface-variant">{step.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2 lg:items-center">
          <div className="space-y-8">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-primary-fixed-dim">For Parents</p>
              <h3 className="mt-4 text-3xl font-semibold tracking-tight text-white">
                Manage your child's day
              </h3>
            </div>
            <div className="space-y-4 rounded-[2rem] border border-border bg-white p-6 shadow-sm shadow-primary-dark/5">
              <div className="rounded-[1.75rem] border border-border bg-background p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">My Children</p>
                    <p className="mt-2 text-sm text-muted">2 children enrolled</p>
                  </div>
                  <div className="inline-flex items-center rounded-2xl bg-surface-container-low px-3 py-1 text-sm text-on-surface-variant">
                    2x
                  </div>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl bg-white p-4 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted">AA</p>
                    <p className="mt-3 text-sm font-semibold text-foreground">Ayaan Ali</p>
                  </div>
                  <div className="rounded-3xl bg-white p-4 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted">SM</p>
                    <p className="mt-3 text-sm font-semibold text-foreground">Sara Malik</p>
                  </div>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.5rem] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">Alerts</p>
                    <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">2 New</span>
                  </div>
                  <div className="mt-4 space-y-3 text-sm text-on-surface-variant">
                    <p>Van delayed by 7 mins</p>
                    <p>Student dropped off</p>
                  </div>
                </div>
                <div className="rounded-[1.5rem] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">Transport Schedule</p>
                    <span className="text-xs text-muted">Today</span>
                  </div>
                  <div className="mt-4 space-y-3 text-sm text-on-surface-variant">
                    <div className="rounded-2xl bg-background p-3">
                      <p className="text-sm text-muted">Pick-up</p>
                      <p className="text-lg font-semibold text-foreground">07:15 AM</p>
                    </div>
                    <div className="rounded-2xl bg-background p-3">
                      <p className="text-sm text-muted">Drop-off</p>
                      <p className="text-lg font-semibold text-foreground">02:30 PM</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="flex items-center justify-between gap-4 rounded-[2rem] bg-primary p-6 text-white shadow-xl shadow-primary-dark/20">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-primary-fixed-dim">Live Attendance</p>
                <p className="mt-3 text-3xl font-semibold">Full fleet control</p>
              </div>
              <span className="rounded-full bg-primary-dark/80 px-4 py-2 text-xs uppercase tracking-[0.2em] text-primary-fixed-dim">
                Real time
              </span>
            </div>
            <div className="rounded-[2rem] bg-primary p-6 text-white shadow-xl shadow-primary-dark/20">
              <div className="space-y-4">
                {[
                  "Route A-12 (Downtown) — 24/24 Students",
                  "Route B-04 (Northview) — 18/22 Students",
                  "Route C-07 (Riverside) — 20/20 Students",
                ].map((item) => (
                  <div key={item} className="flex items-center justify-between rounded-3xl bg-primary-dark/80 p-4">
                    <p className="text-sm text-primary-fixed-dim">{item}</p>
                    <span className="text-xs uppercase tracking-[0.2em] text-emerald-300">On time</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.75rem] bg-primary-dark/80 p-5 text-center">
                  <p className="text-5xl font-semibold text-primary-fixed-dim">42</p>
                  <p className="mt-2 text-sm text-primary-fixed-dim">Active Drivers</p>
                </div>
                <div className="rounded-[1.75rem] bg-primary-dark/80 p-5 text-center">
                  <p className="text-5xl font-semibold text-emerald-400">12</p>
                  <p className="mt-2 text-sm text-primary-fixed-dim">Daily Routes</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      <section id="plans" className="bg-primary-dark px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-fixed-dim">Transparent plans for every family</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Flexible subscriptions with easy digital wallet payments.
          </h2>
        </div>
        <div className="mx-auto mt-12 grid gap-6 lg:grid-cols-4">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative overflow-hidden rounded-[2rem] border bg-surface p-7 shadow-[var(--shadow-card)] transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary hover:shadow-[var(--shadow-card-hover)] ${
                plan.featured ? "border-primary shadow-[var(--shadow-card-hover)]" : "border-border"
              }`}
            >
              {plan.featured && (
                <div className="absolute left-0 top-0 h-2 w-full bg-primary-dark" />
              )}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">{plan.name}</p>
                  <p className="mt-3 text-3xl font-semibold text-foreground">{plan.price}</p>
                </div>
                {plan.featured && (
                  <span className="rounded-full bg-primary-dark px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-white">
                    Popular
                  </span>
                )}
              </div>
              <p className="mt-5 text-sm text-muted">{plan.note}</p>
              <ul className="mt-8 space-y-4 text-sm text-on-surface-variant">
                {plan.items.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-primary-fixed text-primary">
                      <Check className="h-4 w-4" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className={`mt-8 inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition ${
                  plan.featured
                    ? "bg-primary text-white hover:bg-[#2563a0]"
                    : "border border-primary text-primary bg-transparent hover:bg-primary/5"
                }`}
              >
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="bg-primary-dark px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-[2rem] border border-border bg-surface p-8 shadow-[var(--shadow-card)] sm:p-12">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">Contact</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Get in touch with the VanGo Plus team
              </h2>
              <p className="mt-4 text-base leading-8 text-on-surface-variant">
                Need support, want to explore a plan, or want a quick demo for your school transport service? We’d love to hear from you.
              </p>
              <Link
                href="/register"
                className="mt-6 inline-flex items-center justify-center rounded-full bg-primary-dark px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark/80"
              >
                Request a Demo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <div className="rounded-[1.5rem] border border-border bg-surface-bright p-5 shadow-sm">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Mail className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted">Email</p>
                <p className="mt-3 text-sm font-semibold text-foreground">support@vango-plus.com</p>
              </div>

              <div className="rounded-[1.5rem] border border-border bg-surface-bright p-5 shadow-sm">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Phone className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted">Phone</p>
                <p className="mt-3 text-sm font-semibold text-foreground">+92 300 1234567</p>
              </div>

              <div className="rounded-[1.5rem] border border-border bg-surface-bright p-5 shadow-sm">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted">Location</p>
                <p className="mt-3 text-sm font-semibold text-foreground">Lahore, Pakistan</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-primary-dark px-4 py-16 text-primary-fixed-dim sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div className="space-y-4">
            <p className="text-xl font-semibold text-white">VanGo Plus</p>
            <p className="max-w-sm text-sm leading-7 text-primary-fixed-dim">
              Making school transport safer and more manageable for the next generation of students and parents.
            </p>
            <p className="text-sm text-primary-fixed-dim">© 2026 VanGo Plus. All rights reserved.</p>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-fixed-dim">Resources</p>
            <ul className="mt-6 space-y-3 text-sm text-primary-fixed-dim">
              <li>
                <a href="#" className="transition hover:text-white">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="transition hover:text-white">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-fixed-dim">Company</p>
            <ul className="mt-6 space-y-3 text-sm text-primary-fixed-dim">
              <li>
                <a href="#" className="transition hover:text-white">
                  Safety Standards
                </a>
              </li>
              <li>
                <a href="#" className="transition hover:text-white">
                  Support Center
                </a>
              </li>
              <li>
                <a href="#" className="transition hover:text-white">
                  Developer Portal
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </main>
  );
}
