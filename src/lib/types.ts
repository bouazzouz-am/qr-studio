export const PAYLOAD_TYPES = [
  "url",
  "text",
  "wifi",
  "contact",
  "email",
  "sms",
  "phone",
  "location",
  "event",
] as const;

export type PayloadType = (typeof PAYLOAD_TYPES)[number];

export type View = "create" | "batch" | "history" | "settings";

export interface FormState {
  type: PayloadType;
  url: string;
  text: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: "WPA" | "WEP" | "nopass";
  wifiHidden: boolean;
  contactName: string;
  contactOrg: string;
  contactPhone: string;
  contactEmail: string;
  contactWebsite: string;
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  smsPhone: string;
  smsBody: string;
  phoneNumber: string;
  locationLat: string;
  locationLng: string;
  locationLabel: string;
  eventTitle: string;
  eventStart: string;
  eventEnd: string;
  eventLocation: string;
  eventDescription: string;
}

export type Ecc = "L" | "M" | "Q" | "H";
export type CornerStyle = "square" | "rounded" | "dot";
export type ModuleStyle = "square" | "rounded" | "dot";

export interface StyleState {
  size: number;
  margin: number;
  ecc: Ecc;
  dark: string;
  light: string;
  transparent: boolean;
  logoDataUrl: string | null;
  logoScale: number;
  cornerStyle: CornerStyle;
  moduleStyle: ModuleStyle;
}

export interface HistoryEntry {
  id: string;
  type: PayloadType;
  label: string;
  payload: string;
  form: FormState;
  style: StyleState;
  thumbnail: string;
  createdAt: number;
}

export interface Settings {
  theme: "light" | "dark" | "system";
  historyLimit: number;
  autoSave: boolean;
  defaultStyle: StyleState;
}

export interface BatchItem {
  id: string;
  label: string;
  payload: string;
  svg: string;
  error?: string;
}
