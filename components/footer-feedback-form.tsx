"use client"

import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import { addDoc, collection, serverTimestamp } from "firebase/firestore"
// ⬇️ Use the SAME import your other files use to get `db`
import { db } from "@/lib/firebase"

export function FooterFeedbackForm() {
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null)

  // hide the message automatically after 10 seconds
  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(null), 10000)
    return () => clearTimeout(timer)
  }, [status])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const message = String(new FormData(form).get("feedback") || "").trim()

    if (!message) {
      setStatus({ type: "error", text: "Please write a note first." })
      return
    }

    setSending(true)
    setStatus(null)
    try {
      await addDoc(collection(db, "feedback"), {
        message: message.slice(0, 500),
        page: typeof window !== "undefined" ? window.location.pathname : "",
        status: "new",
        createdAt: serverTimestamp(),
      })
      form.reset()
      setStatus({ type: "success", text: "Thank you for your feedback!" })
    } catch (err) {
      console.error(err)
      setStatus({ type: "error", text: "Could not send. Please try again." })
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6">
      <label htmlFor="footer-feedback" className="text-sm font-medium text-primary-foreground">
        Share your feedback
      </label>
      <div className="mt-2 flex max-w-xs overflow-hidden rounded-md border border-primary-foreground/20 bg-primary-foreground/10">
        <input
          id="footer-feedback"
          name="feedback"
          type="text"
          maxLength={500}
          required
          placeholder="Write a quick note"
          className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-primary-foreground outline-none placeholder:text-primary-foreground/50"
        />
        <button
          type="submit"
          disabled={sending}
          className="bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </div>
      {status && (
        <p
          role="status"
          aria-live="polite"
          className={`mt-2 text-xs ${status.type === "success" ? "text-green-400" : "text-red-400"}`}
        >
          {status.text}
        </p>
      )}
    </form>
  )
}