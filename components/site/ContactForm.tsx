"use client";

import { useRef, useState } from "react";

const TYPES = ["Website", "Automation", "Software", "Other"];

export function ContactForm() {
  const [type, setType] = useState("Website");
  const [status, setStatus] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = formRef.current;
    if (!form) return;

    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    data.type = type;

    let valid = true;
    (["n", "e", "m"] as const).forEach((id) => {
      const element = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`);
      if (!element) return;
      const bad = !element.value.trim() || (id === "e" && !element.checkValidity());
      element.parentElement?.classList.toggle("err", bad);
      if (bad) valid = false;
    });

    if (!valid) {
      setStatus("Please fill all fields correctly.");
      return;
    }

    setStatus("Sending…");
    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: "service_nbpkxnn",
          template_id: "template_c5tvdpq",
          user_id: "HfyZaYAmRNPexTrEG",
          template_params: data,
        }),
      });
      if (!response.ok) throw new Error("EmailJS failed");
      setStatus("✅ Sent! I’ll reply soon.");
      form.reset();
    } catch {
      setStatus("Opening your email app instead…");
      window.location.href =
        "mailto:farhantareqofficial@gmail.com?subject=" +
        encodeURIComponent(`Project: ${type}`) +
        "&body=" +
        encodeURIComponent(`${data.message}\n\n— ${data.from_name} (${data.reply_to})`);
    }
  }

  return (
    <section id="contact">
      <p className="kick rv">Hire me</p>
      <h2 className="rv">
        Describe your <span>challenge</span>
      </h2>
      <div className="contact-quick rv">
        <p>
          <b>Need immediately?</b> Direct call/whatsapp me!
        </p>
        <div className="contact-actions">
          <a className="btn" href="tel:+8801308880030">
            <svg>
              <use href="#ph" />
            </svg>
            Call now!
          </a>
          <a
            className="btn ghost"
            href="https://wa.me/8801308880030"
            target="_blank"
            rel="noopener"
          >
            <svg>
              <use href="#wa" />
            </svg>
            WhatsApp
          </a>
        </div>
      </div>
      <form id="f" className="card rv" noValidate onSubmit={handleSubmit} ref={formRef}>
        <div className="fld">
          <input name="from_name" id="n" placeholder=" " required autoComplete="name" />
          <label htmlFor="n">Your name</label>
        </div>
        <div className="fld">
          <input name="reply_to" id="e" type="email" placeholder=" " required autoComplete="email" />
          <label htmlFor="e">Your email</label>
        </div>
        <div className="chips" id="ch">
          {TYPES.map((item) => (
            <button
              type="button"
              key={item}
              className={item === type ? "on" : undefined}
              onClick={() => setType(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="fld">
          <textarea name="message" id="m" rows={5} placeholder=" " required />
          <label htmlFor="m">What should I solve for you?</label>
        </div>
        <button className="btn" type="submit">
          Send message
          <svg>
            <use href="#ar" />
          </svg>
        </button>
        <div id="st" role="status">
          {status}
        </div>
      </form>
    </section>
  );
}
