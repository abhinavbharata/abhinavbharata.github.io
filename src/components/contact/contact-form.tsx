"use client";
import { useState } from "react";
import { profile } from "@/data/profile";
import { Button } from "@/components/ui/button";

export function ContactForm() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const href =
    profile.emailHref +
    "?subject=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(message.replace(/\r?\n/g, "\r\n"));
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setNotice("Email address copied.");
    } catch {
      setNotice("Select the direct email address to copy it manually.");
    }
  }
  return (
    <div className="space-y-5">
      <Button variant="secondary" onClick={copyEmail}>
        Copy email address
      </Button>
      <p role="status">{notice}</p>
      <h2 className="text-xl font-semibold">Compose an email</h2>
      <p>
        Open a draft in your email app. You can review it there before sending.
      </p>
      <label className="block">
        Subject
        <input
          className="border-border bg-surface mt-1 block w-full rounded border p-2"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </label>
      <label className="block">
        Message
        <textarea
          rows={4}
          className="border-border bg-surface mt-1 block w-full rounded border p-2"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      <a className="text-accent underline" href={href}>
        Open email draft
      </a>
    </div>
  );
}
