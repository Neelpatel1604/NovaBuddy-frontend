"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, BookOpen, MessageSquare, Brain } from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="border-b border-border/50">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold font-[family-name:var(--font-space-grotesk)]">
              NovaBuddy
            </span>
          </div>
          <Link href={isAuthenticated ? "/dashboard" : "/auth"}>
            <Button variant="ghost" size="sm">
              {isAuthenticated ? "Dashboard" : "Sign in"}
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl text-center space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-xs text-muted-foreground">
            <Sparkles className="h-3 w-3 text-primary" />
            Powered by Amazon Nova AI
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold leading-tight font-[family-name:var(--font-space-grotesk)]">
            Turn any lecture into your personal{" "}
            <span className="text-primary">AI study buddy</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-lg mx-auto">
            Upload PDFs, audio, or video. Get instant summaries, quizzes, and an
            AI tutor that knows your material inside out.
          </p>

          <div className="flex items-center justify-center gap-3">
            <Link href={isAuthenticated ? "/dashboard" : "/auth"}>
              <Button size="lg" className="gap-2 shadow-lg shadow-primary/20">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </main>

      {/* Feature strip */}
      <section className="border-t border-border/50 py-12">
        <div className="mx-auto max-w-4xl grid gap-8 sm:grid-cols-3 px-4 sm:px-6">
          {[
            {
              icon: BookOpen,
              title: "Smart Summaries",
              desc: "Key concepts extracted in seconds",
            },
            {
              icon: Brain,
              title: "Auto Quizzes",
              desc: "Test your knowledge with generated MCQs",
            },
            {
              icon: MessageSquare,
              title: "Chat with Nova",
              desc: "Ask follow-up questions about any lecture",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="text-center space-y-2"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-4">
        <p className="text-center text-xs text-muted-foreground">
          Built for the Amazon Nova AI Hackathon 2026
        </p>
      </footer>
    </div>
  );
}
