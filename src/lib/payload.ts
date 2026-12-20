import type { FormState, PayloadType } from "./types";

export const TYPE_META: Record<
  PayloadType,
  { label: string; hint: string; placeholder: string }
> = {
  url: {
    label: "Website URL",
    hint: "Open a website, landing page, or portfolio.",
    placeholder: "https://example.com",
  },
  text: {
    label: "Plain text",
    hint: "Any message, serial number, or short note.",
    placeholder: "Hello from QR Studio",
  },
  wifi: {
    label: "Wi-Fi network",
    hint: "Guests scan once and connect automatically.",
    placeholder: "My Network",
  },
  contact: {
    label: "Contact card",
    hint: "Save a vCard straight to a phone.",
    placeholder: "Jane Doe",
  },
  email: {
    label: "Email",
    hint: "Prefill an email with subject and body.",
    placeholder: "hello@example.com",
  },
  sms: {
    label: "SMS",
    hint: "Open the messages app with a prefilled text.",
    placeholder: "+1 555 000 1234",
  },
  phone: {
    label: "Phone call",
    hint: "Tap to dial a number.",
    placeholder: "+1 555 000 1234",
  },
  location: {
    label: "Location",
    hint: "Share coordinates or a place label.",
    placeholder: "37.7749",
  },
  event: {
    label: "Calendar event",
    hint: "Add a meeting to any calendar app.",
    placeholder: "Design review",
  },
};

export function defaultForm(): FormState {
  return {
    type: "url",
    url: "https://example.com",
    text: "",
    wifiSsid: "",
    wifiPassword: "",
    wifiEncryption: "WPA",
    wifiHidden: false,
    contactName: "",
    contactOrg: "",
    contactPhone: "",
    contactEmail: "",
    contactWebsite: "",
    emailTo: "",
    emailSubject: "",
    emailBody: "",
    smsPhone: "",
    smsBody: "",
    phoneNumber: "",
    locationLat: "",
    locationLng: "",
    locationLabel: "",
    eventTitle: "",
    eventStart: "",
    eventEnd: "",
    eventLocation: "",
    eventDescription: "",
  };
}

function escapeWifi(value: string) {
  return value.replace(/([\\,;:"])/g, "\\$1");
}

function escapeVCard(value: string) {
  return value.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");
}

function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function compactDateTime(value: string) {
  return value.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function buildPayload(form: FormState): string {
  switch (form.type) {
    case "url":
      return normalizeUrl(form.url);

    case "text":
      return form.text.trim();

    case "wifi":
      return `WIFI:T:${form.wifiEncryption};S:${escapeWifi(
        form.wifiSsid.trim(),
      )};P:${
        form.wifiEncryption === "nopass" ? "" : escapeWifi(form.wifiPassword)
      };${form.wifiHidden ? "H:true;" : ""};`;

    case "contact": {
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeVCard(form.contactName.trim())};;;;`,
        `FN:${escapeVCard(form.contactName.trim())}`,
      ];
      if (form.contactOrg.trim()) lines.push(`ORG:${escapeVCard(form.contactOrg.trim())}`);
      if (form.contactPhone.trim())
        lines.push(`TEL;TYPE=CELL:${escapeVCard(form.contactPhone.trim())}`);
      if (form.contactEmail.trim())
        lines.push(`EMAIL:${escapeVCard(form.contactEmail.trim())}`);
      if (form.contactWebsite.trim())
        lines.push(`URL:${escapeVCard(normalizeUrl(form.contactWebsite))}`);
      lines.push("END:VCARD");
      return lines.join("\n");
    }

    case "email": {
      const params = new URLSearchParams();
      if (form.emailSubject.trim()) params.set("subject", form.emailSubject.trim());
      if (form.emailBody.trim()) params.set("body", form.emailBody.trim());
      const query = params.toString();
      return `mailto:${form.emailTo.trim()}${query ? `?${query}` : ""}`;
    }

    case "sms":
      return `SMSTO:${form.smsPhone.trim()}:${form.smsBody.trim()}`;

    case "phone":
      return `tel:${form.phoneNumber.trim().replace(/\s/g, "")}`;

    case "location": {
      const lat = form.locationLat.trim();
      const lng = form.locationLng.trim();
      const label = form.locationLabel.trim();
      return `geo:${lat},${lng}${label ? `?Q=${encodeURIComponent(label)}` : ""}`;
    }

    case "event": {
      const lines = [
        "BEGIN:VEVENT",
        `SUMMARY:${escapeVCard(form.eventTitle.trim())}`,
      ];
      if (form.eventStart) lines.push(`DTSTART:${compactDateTime(form.eventStart)}`);
      if (form.eventEnd) lines.push(`DTEND:${compactDateTime(form.eventEnd)}`);
      if (form.eventLocation.trim())
        lines.push(`LOCATION:${escapeVCard(form.eventLocation.trim())}`);
      if (form.eventDescription.trim())
        lines.push(`DESCRIPTION:${escapeVCard(form.eventDescription.trim())}`);
      lines.push("END:VEVENT");
      return lines.join("\n");
    }
  }
}

export function payloadLabel(form: FormState) {
  switch (form.type) {
    case "url":
      return form.url.trim().replace(/^https?:\/\//, "") || "Website";
    case "text":
      return form.text.trim().slice(0, 60) || "Plain text";
    case "wifi":
      return form.wifiSsid.trim() || "Wi-Fi network";
    case "contact":
      return form.contactName.trim() || "Contact card";
    case "email":
      return form.emailTo.trim() || "Email";
    case "sms":
      return form.smsPhone.trim() || "SMS";
    case "phone":
      return form.phoneNumber.trim() || "Phone number";
    case "location":
      return form.locationLabel.trim() || "Location";
    case "event":
      return form.eventTitle.trim() || "Calendar event";
  }
}

export function validateForm(form: FormState): string | null {
  switch (form.type) {
    case "url":
      return form.url.trim() ? null : "Enter a URL to generate a code.";
    case "text":
      return form.text.trim() ? null : "Enter some text to generate a code.";
    case "wifi":
      if (!form.wifiSsid.trim()) return "Enter the network name (SSID).";
      if (form.wifiEncryption !== "nopass" && !form.wifiPassword.trim())
        return "Enter the network password, or switch encryption to None.";
      return null;
    case "contact":
      return form.contactName.trim() ? null : "Enter a name for the contact card.";
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.emailTo.trim())
        ? null
        : "Enter a valid email address.";
    case "sms":
      if (!form.smsPhone.trim()) return "Enter a phone number.";
      return form.smsBody.trim() ? null : "Enter a message.";
    case "phone":
      return form.phoneNumber.trim() ? null : "Enter a phone number.";
    case "location": {
      if (!form.locationLat.trim() || !form.locationLng.trim())
        return "Enter both latitude and longitude.";
      const lat = Number(form.locationLat);
      const lng = Number(form.locationLng);
      if (Number.isNaN(lat) || Number.isNaN(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)
        return "Latitude must be -90…90 and longitude -180…180.";
      return null;
    }
    case "event":
      return form.eventTitle.trim() ? null : "Enter an event title.";
  }
}

export function payloadBytes(payload: string) {
  return new TextEncoder().encode(payload).length;
}
