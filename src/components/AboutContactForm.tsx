"use client";

import { type FormEvent, useState } from "react";
import { pushAnalyticsEvent } from "@/components/analytics/analytics";

const WEB3FORMS_ACCESS_KEY = "0298bff7-9490-4cde-9a42-26922dc72d82";
const fieldClassName =
  "w-full rounded-[1.2rem] border-2 border-brand/40 bg-white px-4 py-3 text-foreground outline-none transition placeholder:text-foreground/55 focus:border-brand disabled:cursor-not-allowed disabled:opacity-50";

export function AboutContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    // Read the fields before they are disabled, which would leave them out.
    const fields = Object.fromEntries(new FormData(form));
    const projectType = String(fields.project_type);
    const track = (eventName: string) =>
      pushAnalyticsEvent(eventName, {
        form_name: "about_contact_form",
        project_type: projectType || "unspecified",
      });

    setStatus("sending");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: projectType
            ? `Portfolio enquiry: ${projectType}`
            : "Portfolio enquiry",
          ...fields,
        }),
      });
      const result = (await response.json()) as { success?: boolean };

      if (!response.ok || !result.success) {
        throw new Error("Submission failed");
      }

      track("email_send_success");
      form.reset();
      setStatus("sent");
    } catch {
      track("email_send_error");
      setStatus("error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <fieldset
        disabled={status === "sending" || status === "sent"}
        className="min-w-0 space-y-4"
      >
        <input
          type="text"
          name="botcheck"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            name="name"
            autoComplete="name"
            aria-label="Name"
            placeholder="NAME"
            className={fieldClassName}
          />
          <input
            type="email"
            name="email"
            autoComplete="email"
            aria-label="Email"
            placeholder="EMAIL"
            required
            className={fieldClassName}
          />
        </div>

        <input
          type="text"
          name="project_type"
          aria-label="Project type"
          placeholder="PROJECT TYPE"
          className={`block ${fieldClassName}`}
        />

        <textarea
          name="message"
          aria-label="Message"
          placeholder="MESSAGE"
          rows={6}
          required
          className={fieldClassName}
        />

        <button
          type="submit"
          className="rounded-full border border-[#8b0f57] bg-[#8b0f57] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6f0c45] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === "sending" ? "SENDING" : "SUBMIT"}
        </button>
      </fieldset>

      {status === "sent" ? (
        <p role="status" className="text-center text-sm font-semibold">
          Thanks for your email!
        </p>
      ) : null}

      {status === "error" ? (
        <p role="alert" className="text-sm font-semibold">
          SOMETHING WENT WRONG. PLEASE TRY AGAIN.
        </p>
      ) : null}
    </form>
  );
}
