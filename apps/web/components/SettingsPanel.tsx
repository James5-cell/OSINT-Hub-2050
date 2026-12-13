"use client";
import { X } from "lucide-react";
import { useLocale } from "@/lib/locale-context";
import { THEME_OPTIONS, useTheme } from "@/lib/theme-context";
import SideDialog from "./SideDialog";
export default function SettingsPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { locale, setLocale, settings, updateSettings } = useLocale();
  const { preference, setTheme } = useTheme();
  const zh = locale === "zh-TW";
  return (
    <SideDialog open={open} onClose={onClose} labelledBy="settings-heading" className="settings-panel">
      <div className="site-dialog-scroll p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 id="settings-heading" className="text-2xl">
            {zh ? "設定" : "Settings"}
          </h2>
          <button
            className="settings-close"
            type="button"
            aria-label={zh ? "關閉設定" : "Close settings"}
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <fieldset className="settings-section">
          <legend >{zh ? "外觀" : "Appearance"}</legend>
          <div className="settings-options settings-appearance">
            {THEME_OPTIONS.map((t) => (
              <label className="settings-option" key={t}>
                <input className="sr-only" type="radio" name="appearance" value={t} checked={preference === t}
                  onChange={() => setTheme(t)} />
                <span>{t === "system" ? (zh ? "跟隨系統" : "System") : t === "dark" ? (zh ? "深色" : "Dark") : (zh ? "淺色" : "Light")}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="settings-section">
          <legend >{zh ? "語言" : "Language"}</legend>
          <div className="settings-options">
            {(["en", "zh-TW"] as const).map((l) => (
              <button
                key={l}
                type="button"
                lang={l}
                aria-pressed={locale === l}
                onClick={() => setLocale(l)}
              >
                {l === "en" ? "English" : "繁體中文"}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="settings-section">
          <label className="settings-check">
            <input
              type="checkbox"
              checked={settings.showMascot}
              onChange={(e) => updateSettings({ showMascot: e.target.checked })}
            />
            <span>{zh ? "顯示桌寵" : "Show mascot"}</span>
          </label>
          <label className="settings-check">
            <input
              type="checkbox"
              checked={settings.showFullEthicalGuidance}
              onChange={(e) => updateSettings({ showFullEthicalGuidance: e.target.checked })}
            />
            <span>{zh ? "在工具介紹中顯示完整使用注意事項" : "Show full usage guidance in resource details"}</span>
          </label>
        </div>
      </div>
    </SideDialog>
  );
}
