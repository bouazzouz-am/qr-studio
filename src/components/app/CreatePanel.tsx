import {
  CalendarDays,
  Contact,
  Link2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Type,
  Wifi,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TypeFields } from "./TypeFields";
import { StylePanel } from "./StylePanel";
import { QrPreview, type ExportFormat } from "./QrPreview";
import { TYPE_META, validateForm } from "@/lib/payload";
import { cn } from "@/lib/utils";
import { PAYLOAD_TYPES, type FormState, type PayloadType, type StyleState } from "@/lib/types";
import type { GeneratedQr } from "@/lib/qr";

const ICONS = {
  url: Link2,
  text: Type,
  wifi: Wifi,
  contact: Contact,
  email: Mail,
  sms: MessageSquare,
  phone: Phone,
  location: MapPin,
  event: CalendarDays,
} satisfies Record<PayloadType, typeof Link2>;

interface CreatePanelProps {
  form: FormState;
  onFormChange: (patch: Partial<FormState>) => void;
  style: StyleState;
  onStyleChange: (patch: Partial<StyleState>) => void;
  payload: string;
  generated: GeneratedQr | null;
  png: string | null;
  error: string | null;
  isGenerating: boolean;
  verify: { ok: boolean; decoded: string | null } | null;
  onGenerate: () => void;
  onSave: (format: ExportFormat) => void;
  onCopyImage: () => void;
  onCopyPayload: () => void;
  onVerify: () => void;
  onZoom: () => void;
  onLogoUpload: (file: File) => void;
  onResetStyle: () => void;
}

export function CreatePanel({
  form,
  onFormChange,
  style,
  onStyleChange,
  payload,
  generated,
  png,
  error,
  isGenerating,
  verify,
  onGenerate,
  onSave,
  onCopyImage,
  onCopyPayload,
  onVerify,
  onZoom,
  onLogoUpload,
  onResetStyle,
}: CreatePanelProps) {
  const validation = validateForm(form);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-sm">What are we encoding?</CardTitle>
            <p className="text-xs text-muted-foreground">
              Pick a format — we will build the payload for you.
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {PAYLOAD_TYPES.map((type) => {
                const Icon = ICONS[type];
                const active = form.type === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onFormChange({ type })}
                    title={TYPE_META[type].label}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 rounded-lg border px-1 py-3 text-[11px] font-medium transition-all",
                      active
                        ? "border-primary bg-primary/10 text-primary shadow-sm"
                        : "text-muted-foreground hover:border-primary/40 hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                    <span className="truncate">{TYPE_META[type].label.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
              {TYPE_META[form.type].hint}
            </div>

            <TypeFields form={form} onChange={onFormChange} />

            {validation && (
              <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                {validation}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <StylePanel
              style={style}
              onChange={onStyleChange}
              onLogoUpload={onLogoUpload}
              onReset={onResetStyle}
            />
          </CardContent>
        </Card>
      </div>

      <div className="lg:sticky lg:top-6 lg:self-start">
        <QrPreview
          payload={payload}
          generated={generated}
          png={png}
          error={error}
          isGenerating={isGenerating}
          transparent={style.transparent}
          verify={verify}
          onGenerate={onGenerate}
          onSave={onSave}
          onCopyImage={onCopyImage}
          onCopyPayload={onCopyPayload}
          onVerify={onVerify}
          onZoom={onZoom}
        />
      </div>
    </div>
  );
}
