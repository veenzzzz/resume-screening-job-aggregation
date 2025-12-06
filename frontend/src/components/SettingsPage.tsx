import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { loadSettings, saveSettings, defaultSettings, exportSettingsAsJson, applyAppearance, type AppSettings } from "@/utils/settings";

interface SettingsPageProps {
  onBack: () => void;
}

type TabKey = "appearance" | "scoring" | "branding" | "features" | "notifications" | "security" | "locale" | "data";

export function SettingsPage({ onBack }: SettingsPageProps) {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeTab, setActiveTab] = useState<TabKey>("appearance");

  useEffect(() => {
    saveSettings(settings);
    applyAppearance(settings);
  }, [settings]);

  const total = useMemo(
    () => settings.weightSkills + settings.weightExperience + settings.weightEducation,
    [settings]
  );

  const handleImport = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    try {
      const parsed = JSON.parse(text) as Partial<AppSettings>;
      setSettings(prev => ({ ...prev, ...parsed } as AppSettings));
    } catch {
      alert("Invalid settings file");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <h1 className="heading-xl text-gray-900">Settings</h1>
          <div className="flex gap-2">
            <Button onClick={onBack}>Back</Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-4 gap-6">
        <nav className="md:col-span-1 space-y-1">
          {(["appearance","scoring","branding","features","notifications","security","locale","data"] as TabKey[]).map(tab => (
            <button
              key={tab}
              className={`w-full text-left px-3 py-2 rounded-md border ${activeTab===tab? 'bg-primary-50 border-primary-200 text-primary-700':'bg-white border-gray-200'}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab[0].toUpperCase()+tab.slice(1)}
            </button>
          ))}
        </nav>

        <section className="md:col-span-3 space-y-6">
          {activeTab === "appearance" && (
            <Card>
              <CardHeader><CardTitle className="heading-md">Appearance</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Theme</Label>
                  <Button variant="outline" onClick={() => setSettings(p=>({ ...p, theme: p.theme==='dark'?'light':'dark' }))}>
                    {settings.theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Accent Color</Label>
                  <input type="color" value={settings.accentColor} onChange={(e)=>setSettings(p=>({ ...p, accentColor: e.target.value }))} />
                </div>

                <div>
                  <div className="flex justify-between"><Label>Font Size ({Math.round(settings.fontScale*100)}%)</Label></div>
                  <Slider value={[Math.round(settings.fontScale*100)]} onValueChange={([v])=>setSettings(p=>({ ...p, fontScale: v/100 }))} min={85} max={130} step={1} />
                </div>

                <div className="space-y-2">
                  <Label>Density</Label>
                  <div className="flex gap-2">
                    {(["compact","standard","spacious"] as const).map(d => (
                      <Button key={d} variant={settings.density===d?"default":"outline"} onClick={()=>setSettings(p=>({ ...p, density: d }))}>{d}</Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "scoring" && (
            <Card>
              <CardHeader><CardTitle className="heading-md">Scoring & Algorithm</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between"><Label>Skills ({settings.weightSkills}%)</Label></div>
                  <Slider value={[settings.weightSkills]} onValueChange={([v])=>setSettings(p=>({ ...p, weightSkills: v }))} max={100} step={1} />
                </div>
                <div>
                  <div className="flex justify-between"><Label>Experience ({settings.weightExperience}%)</Label></div>
                  <Slider value={[settings.weightExperience]} onValueChange={([v])=>setSettings(p=>({ ...p, weightExperience: v }))} max={100} step={1} />
                </div>
                <div>
                  <div className="flex justify-between"><Label>Education ({settings.weightEducation}%)</Label></div>
                  <Slider value={[settings.weightEducation]} onValueChange={([v])=>setSettings(p=>({ ...p, weightEducation: v }))} max={100} step={1} />
                </div>
                <p className="body-sm text-gray-500">Total: {total}%</p>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setSettings(p=>({ ...p, weightSkills:50, weightExperience:30, weightEducation:20 }))}>Reset Weights</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "branding" && (
            <Card>
              <CardHeader><CardTitle className="heading-md">Branding</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Company Name</Label><Input value={settings.companyName} onChange={(e)=>setSettings(p=>({ ...p, companyName: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Tagline</Label><Input value={settings.companyTagline} onChange={(e)=>setSettings(p=>({ ...p, companyTagline: e.target.value }))} /></div>
                <div className="space-y-2">
                  <Label>Logo</Label>
                  <input type="file" accept="image/*" onChange={async (e)=>{
                    const file = e.target.files?.[0];
                    if(!file){ setSettings(p=>({ ...p, logoDataUrl: null })); return; }
                    const reader = new FileReader();
                    reader.onload = ()=> setSettings(p=>({ ...p, logoDataUrl: String(reader.result) }));
                    reader.readAsDataURL(file);
                  }} />
                  {settings.logoDataUrl && (<img src={settings.logoDataUrl} alt="Logo" className="h-16 object-contain" />)}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "features" && (
            <Card>
              <CardHeader><CardTitle className="heading-md">Features</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="body-md">Auto-skill extraction</span>
                  <button type="button" aria-pressed={settings.autoSkillExtraction} onClick={()=>setSettings(p=>({ ...p, autoSkillExtraction: !p.autoSkillExtraction }))} className="inline-flex items-center justify-start h-6 w-11 rounded-full border border-gray-300">
                    <span className={`block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${settings.autoSkillExtraction?'translate-x-5 bg-primary-600':'translate-x-0'}`}/>
                  </button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "notifications" && (
            <Card>
              <CardHeader><CardTitle className="heading-md">Notifications</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="flex items-center gap-2"><input type="checkbox" checked={settings.notifications.email} onChange={(e)=>setSettings(p=>({ ...p, notifications:{...p.notifications, email:e.target.checked} }))}/> Email</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={settings.notifications.push} onChange={(e)=>setSettings(p=>({ ...p, notifications:{...p.notifications, push:e.target.checked} }))}/> Push</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={settings.notifications.inApp} onChange={(e)=>setSettings(p=>({ ...p, notifications:{...p.notifications, inApp:e.target.checked} }))}/> In-app</label>
                </div>
                <div className="space-y-2">
                  <Label>Frequency</Label>
                  <select value={settings.notifications.frequency} onChange={(e)=>setSettings(p=>({ ...p, notifications:{...p.notifications, frequency:e.target.value as any} }))} className="border rounded px-2 py-1">
                    <option value="instant">Instant</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "security" && (
            <Card>
              <CardHeader><CardTitle className="heading-md">Account & Security</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Two-Factor Authentication (2FA)</span>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={settings.security.twoFactorEnabled} onChange={(e)=>setSettings(p=>({ ...p, security:{...p.security, twoFactorEnabled:e.target.checked} }))}/> Enable</label>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label>Change Password</Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <Input type="password" placeholder="Current" />
                    <Input type="password" placeholder="New" />
                    <Input type="password" placeholder="Confirm" />
                  </div>
                  <Button disabled>Update Password</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "locale" && (
            <Card>
              <CardHeader><CardTitle className="heading-md">Language & Region</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Language</Label>
                  <select value={settings.language} onChange={(e)=>setSettings(p=>({ ...p, language: e.target.value }))} className="border rounded px-2 py-1">
                    <option value="en">English</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Input value={settings.timezone} onChange={(e)=>setSettings(p=>({ ...p, timezone: e.target.value }))} />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "data" && (
            <Card>
              <CardHeader><CardTitle className="heading-md">Data & Backup</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Button onClick={()=>exportSettingsAsJson(settings)}>Export Settings</Button>
                  <label className="inline-flex items-center gap-2">
                    <input type="file" accept="application/json" onChange={(e)=>handleImport(e.target.files?.[0] ?? null)} />
                    Import Settings
                  </label>
                  <Button variant="outline" onClick={()=>setSettings(defaultSettings)}>Reset to Default</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </section>
      </main>
    </div>
  );
}



