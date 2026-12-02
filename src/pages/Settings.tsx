import { Check, Palette } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useUserTheme } from "@/hooks/useUserTheme";

export default function Settings() {
  const { themeId, themes, setUserTheme } = useUserTheme();

  return (
    <DashboardLayout pageLabel="Settings">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-[2rem] font-medium text-[#171717]">Settings</h1>
          <p className="mt-1 text-sm text-[#666]">Manage your application preferences.</p>
        </div>

        <section className="workspace-panel" aria-labelledby="theme-settings-title">
          <div className="flex items-start gap-3">
            <div className="rounded-md bg-[#efebe6] p-2 text-[#444]">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2 id="theme-settings-title" className="text-xl font-medium text-[#171717]">Application theme</h2>
              <p className="mt-1 text-sm text-[#666]">Choose a color theme. Your preference is saved to your account and this device.</p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {themes.map((theme) => {
              const isSelected = themeId === theme.id;

              return (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setUserTheme(theme.id)}
                  className={`flex min-h-16 items-center justify-between rounded-md border px-4 py-3 text-left transition-colors ${isSelected ? "border-[#171717] ring-2 ring-[#171717]/15" : "border-[#d9d2c9] hover:bg-white/60"}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="h-8 w-8 rounded-full border border-black/10" style={{ backgroundColor: `hsl(${theme.primary})` }} />
                    <span className="font-medium text-[#171717]">{theme.label}</span>
                  </span>
                  {isSelected ? <Check className="h-5 w-5 text-[#28634b]" aria-label="Selected" /> : null}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
