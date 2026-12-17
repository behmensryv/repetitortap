"use client";

import { MessageCircle, Phone } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils/azerbaijan";

interface ContactButtonsProps {
  tutorId: string;
  tutorName: string;
  phoneNumber: string;
  whatsappNumber: string;
}

export function ContactButtons({
  tutorId,
  tutorName,
  phoneNumber,
  whatsappNumber,
}: ContactButtonsProps) {
  const waUrl = buildWhatsAppUrl(whatsappNumber, tutorName);
  const telUrl = `tel:${phoneNumber}`;

  const trackClick = (channel: "whatsapp" | "phone") => {
    const payload = JSON.stringify({ tutorId, channel });
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/contact-click", blob);
    } else {
      fetch("/api/contact-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackClick("whatsapp")}
        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
      >
        <MessageCircle className="h-4 w-4" />
        WhatsApp ilə yaz
      </a>

      <a
        href={telUrl}
        onClick={() => trackClick("phone")}
        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 transition-colors"
      >
        <Phone className="h-4 w-4 text-teal-700" />
        Zəng et ({phoneNumber})
      </a>
    </div>
  );
}
