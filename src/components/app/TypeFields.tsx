import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FormState } from "@/lib/types";

interface TypeFieldsProps {
  form: FormState;
  onChange: (patch: Partial<FormState>) => void;
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label className="mb-2 block text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

export function TypeFields({ form, onChange }: TypeFieldsProps) {
  const [showPassword, setShowPassword] = React.useState(false);

  if (form.type === "url") {
    return (
      <Field label="Destination URL">
        <Input
          value={form.url}
          onChange={(event) => onChange({ url: event.target.value })}
          placeholder="https://example.com"
          autoComplete="off"
        />
      </Field>
    );
  }

  if (form.type === "text") {
    return (
      <Field label="Message">
        <Textarea
          value={form.text}
          onChange={(event) => onChange({ text: event.target.value })}
          placeholder="Type anything you want to encode…"
          className="min-h-32 resize-y"
        />
      </Field>
    );
  }

  if (form.type === "wifi") {
    return (
      <div className="space-y-4">
        <Field label="Network name (SSID)">
          <Input
            value={form.wifiSsid}
            onChange={(event) => onChange({ wifiSsid: event.target.value })}
            placeholder="Coffee Shop Guest"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Encryption">
            <Select
              value={form.wifiEncryption}
              onValueChange={(value) =>
                onChange({ wifiEncryption: value as FormState["wifiEncryption"] })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="WPA">WPA / WPA2 / WPA3</SelectItem>
                <SelectItem value="WEP">WEP</SelectItem>
                <SelectItem value="nopass">None</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Password">
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={form.wifiPassword}
                disabled={form.wifiEncryption === "nopass"}
                onChange={(event) => onChange({ wifiPassword: event.target.value })}
                placeholder="Network password"
                className="pr-9"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </Field>
        </div>
        <label className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2.5">
          <span className="text-sm">Hidden network</span>
          <Switch
            checked={form.wifiHidden}
            onCheckedChange={(checked) => onChange({ wifiHidden: checked })}
          />
        </label>
      </div>
    );
  }

  if (form.type === "contact") {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" className="sm:col-span-2">
          <Input
            value={form.contactName}
            onChange={(event) => onChange({ contactName: event.target.value })}
            placeholder="Jane Doe"
          />
        </Field>
        <Field label="Organization">
          <Input
            value={form.contactOrg}
            onChange={(event) => onChange({ contactOrg: event.target.value })}
            placeholder="Acme Studio"
          />
        </Field>
        <Field label="Phone">
          <Input
            value={form.contactPhone}
            onChange={(event) => onChange({ contactPhone: event.target.value })}
            placeholder="+1 555 000 1234"
          />
        </Field>
        <Field label="Email">
          <Input
            value={form.contactEmail}
            onChange={(event) => onChange({ contactEmail: event.target.value })}
            placeholder="jane@example.com"
          />
        </Field>
        <Field label="Website">
          <Input
            value={form.contactWebsite}
            onChange={(event) => onChange({ contactWebsite: event.target.value })}
            placeholder="example.com"
          />
        </Field>
      </div>
    );
  }

  if (form.type === "email") {
    return (
      <div className="space-y-4">
        <Field label="Recipient">
          <Input
            value={form.emailTo}
            onChange={(event) => onChange({ emailTo: event.target.value })}
            placeholder="hello@example.com"
          />
        </Field>
        <Field label="Subject">
          <Input
            value={form.emailSubject}
            onChange={(event) => onChange({ emailSubject: event.target.value })}
            placeholder="Let's talk"
          />
        </Field>
        <Field label="Body">
          <Textarea
            value={form.emailBody}
            onChange={(event) => onChange({ emailBody: event.target.value })}
            placeholder="Write your message…"
          />
        </Field>
      </div>
    );
  }

  if (form.type === "sms") {
    return (
      <div className="space-y-4">
        <Field label="Phone number">
          <Input
            value={form.smsPhone}
            onChange={(event) => onChange({ smsPhone: event.target.value })}
            placeholder="+1 555 000 1234"
          />
        </Field>
        <Field label="Message">
          <Textarea
            value={form.smsBody}
            onChange={(event) => onChange({ smsBody: event.target.value })}
            placeholder="Hi, please call me back."
          />
        </Field>
      </div>
    );
  }

  if (form.type === "phone") {
    return (
      <Field label="Phone number">
        <Input
          value={form.phoneNumber}
          onChange={(event) => onChange({ phoneNumber: event.target.value })}
          placeholder="+1 555 000 1234"
        />
      </Field>
    );
  }

  if (form.type === "location") {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Latitude">
          <Input
            value={form.locationLat}
            onChange={(event) => onChange({ locationLat: event.target.value })}
            placeholder="37.7749"
            inputMode="decimal"
          />
        </Field>
        <Field label="Longitude">
          <Input
            value={form.locationLng}
            onChange={(event) => onChange({ locationLng: event.target.value })}
            placeholder="-122.4194"
            inputMode="decimal"
          />
        </Field>
        <Field label="Label (optional)" className="sm:col-span-2">
          <Input
            value={form.locationLabel}
            onChange={(event) => onChange({ locationLabel: event.target.value })}
            placeholder="San Francisco, CA"
          />
        </Field>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Event title" className="sm:col-span-2">
        <Input
          value={form.eventTitle}
          onChange={(event) => onChange({ eventTitle: event.target.value })}
          placeholder="Design review"
        />
      </Field>
      <Field label="Starts">
        <Input
          type="datetime-local"
          value={form.eventStart}
          onChange={(event) => onChange({ eventStart: event.target.value })}
        />
      </Field>
      <Field label="Ends">
        <Input
          type="datetime-local"
          value={form.eventEnd}
          onChange={(event) => onChange({ eventEnd: event.target.value })}
        />
      </Field>
      <Field label="Location">
        <Input
          value={form.eventLocation}
          onChange={(event) => onChange({ eventLocation: event.target.value })}
          placeholder="Meeting room 3"
        />
      </Field>
      <Field label="Description">
        <Input
          value={form.eventDescription}
          onChange={(event) => onChange({ eventDescription: event.target.value })}
          placeholder="Bring your ideas"
        />
      </Field>
    </div>
  );
}
