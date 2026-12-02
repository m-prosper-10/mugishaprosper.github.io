"use client";

import { Github, Gitlab, Mail } from "lucide-react";
import { socialLinks } from "@/lib/data";
import { motion } from "framer-motion";

function getSocialIcon(label: string) {
  switch (label.toLowerCase()) {
    case "github":
      return <Github className="h-3.5 w-3.5" aria-hidden="true" />;
    case "gitlab":
      return <Gitlab className="h-3.5 w-3.5" aria-hidden="true" />;
    case "email":
      return <Mail className="h-3.5 w-3.5" aria-hidden="true" />;
    default:
      return null;
  }
}

export default function Hero() {
  return (
    <section
      id="hero"
      className="container-minimal pt-8 sm:pt-10 pb-6 sm:pb-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="space-y-5 sm:space-y-6"
      >
        <div className="space-y-2 sm:space-y-3">
          <h1 className="type-display">Mugisha Prosper</h1>
          <p className="type-lead font-medium text-muted-foreground">
            Just an Engineer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-x-8 pt-1 sm:pt-2 type-eyebrow text-muted-foreground">
          {socialLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith("mailto:") ? undefined : "_blank"}
              rel={
                link.href.startsWith("mailto:")
                  ? undefined
                  : "noopener noreferrer"
              }
              className="hover:text-foreground transition-colors inline-flex items-center gap-1.5 group"
            >
              {getSocialIcon(link.label)}
              <span>{link.label}</span>
            </a>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
