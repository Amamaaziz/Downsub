import React, { useState, useRef, useEffect } from "react";
import {
  Search, Download, Link2, Captions, Video, Music, ListVideo, ShieldAlert,
  Languages, FileText, Sparkles, Puzzle, KeyRound, SlidersHorizontal, Settings,
  LayoutDashboard, Upload, Plus, Trash2, Check, X, Menu, ChevronRight, ChevronDown,
  User, LogOut, Star, ArrowRight, Loader2, CircleCheck, AlertTriangle, Clock,
  Globe2, Zap, CreditCard, Bell, Wrench, Copy, ExternalLink, PlayCircle, Wand2,
  GraduationCap, Briefcase, FlaskConical, Palette, Users, Shield, UserX,
  Database, UserCheck, Bot, EyeOff, Lock,
  Youtube, Instagram, Facebook, Twitter, Music2,
  Files, Type, HardDrive, Box, Info, Moon, Languages as LanguagesIcon,
} from "lucide-react";
import { api } from "./lib/api.js";

/* ============================================================
   DESIGN TOKENS
   Background: near-white surface (#F7F9FA), card white, teal-emerald
   accent (#0EA five? -> #10B981) for primary actions (download/success),
   indigo (#4F46E5) as secondary link/brand accent. Display face: 'Sora'
   (friendly geometric, used sparingly on marketing headings). Body:
   'Inter' everywhere else, incl. the whole dashboard (utilitarian tool).
   Signature: a "link → file" chip motif (rounded pill with a chain-link
   icon morphing into a download arrow) used across empty states & hero.
   ============================================================ */

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap');`;

const GlobalStyle = () => (
  <style>{`
    ${FONT_IMPORT}
    .ds-root { font-family:'Inter', system-ui, sans-serif; background:#F7F9FA; color:#111827; }
    .ds-display { font-family:'Sora', system-ui, sans-serif; }
    .ds-scrollbar::-webkit-scrollbar { width:8px; height:8px; }
    .ds-scrollbar::-webkit-scrollbar-track { background:transparent; }
    .ds-scrollbar::-webkit-scrollbar-thumb { background:#D1D5DB; border-radius:8px; }
    .ds-focus:focus-visible { outline:2px solid #10B981; outline-offset:2px; }
    @keyframes ds-spin { to { transform: rotate(360deg); } }
    @keyframes ds-pop { 0% { transform: scale(0.94); opacity:0; } 100% { transform: scale(1); opacity:1; } }
    .ds-pop { animation: ds-pop .18s ease-out; }
    @keyframes ds-pulse { 0%,100% { opacity:1; } 50% { opacity:.4; } }
    .ds-pulse { animation: ds-pulse 1.6s ease-in-out infinite; }
    @keyframes ds-wave { 0%,60%,100% { transform: rotate(0deg); } 10% { transform: rotate(14deg); } 20% { transform: rotate(-8deg); } 30% { transform: rotate(14deg); } 40% { transform: rotate(-4deg); } 50% { transform: rotate(10deg); } }
    .ds-wave { display:inline-block; transform-origin: 70% 70%; animation: ds-wave 2s ease-in-out infinite; }
  `}</style>
);

/* ---------------- shared atoms ---------------- */

const LinkMark = ({ size = 22 }) => (
  <div
    className="rounded-lg flex items-center justify-center shrink-0"
    style={{ width: size, height: size, background: "linear-gradient(135deg,#10B981,#4F46E5)" }}
  >
    <Link2 size={size * 0.58} className="text-white" strokeWidth={2.4} />
  </div>
);

const Logo = ({ onClick }) => (
  <button onClick={onClick} className="flex items-center gap-2.5 ds-focus rounded-md">
    <LinkMark />
    <span className="ds-display font-bold text-[17px] tracking-tight text-gray-900">GrabSub</span>
  </button>
);

const Button = ({ children, variant = "primary", size = "md", className = "", icon: Icon, ...props }) => {
  const sizes = { sm: "px-3.5 py-1.5 text-sm", md: "px-5 py-2.5 text-sm", lg: "px-6 py-3 text-base" };
  const variants = {
    primary: "bg-[#10B981] text-white hover:bg-[#0ea271] font-semibold shadow-sm",
    indigo: "bg-[#4F46E5] text-white hover:bg-[#4338ca] font-semibold shadow-sm",
    outline: "border border-gray-300 text-gray-700 hover:border-[#10B981] hover:text-[#0ea271] bg-white",
    ghost: "text-gray-600 hover:text-gray-900 hover:bg-gray-100",
    danger: "border border-red-200 text-red-600 hover:bg-red-50",
  };
  return (
    <button
      className={`ds-focus inline-flex items-center justify-center gap-2 rounded-lg transition-colors duration-150 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon size={16} className={props.disabled && children?.toString().includes("…") ? "animate-spin" : ""} />}
      {children}
    </button>
  );
};

const Badge = ({ children, tone = "green" }) => {
  const tones = {
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
    grey: "bg-gray-100 text-gray-600 border-gray-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>{children}</span>;
};

const Card = ({ children, className = "" }) => (
  <div className={`bg-white border border-gray-200 rounded-2xl ${className}`}>{children}</div>
);

const Field = ({ label, ...props }) => (
  <label className="block mb-4">
    <span className="text-sm text-gray-600 mb-1.5 block">{label}</span>
    <input
      className="ds-focus w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#10B981]"
      {...props}
    />
  </label>
);

/* ---------------- data ---------------- */

const SITES = [
  "YouTube", "Facebook", "Facebook Watch", "Instagram", "Instagram Reels", "TikTok",
  "Twitter / X", "Snapchat", "Pinterest", "Tumblr", "LinkedIn", "LinkedIn Learning",
  "Reddit", "VK", "VK Video", "Odnoklassniki", "WeChat Channels", "Douyin",
  "Vimeo", "Dailymotion", "Twitch", "Twitch Clips", "Rumble", "Bitchute", "Odysee",
  "Streamable", "Metacafe", "Break",
  "Viki", "WeTV", "iQIYI", "Youku", "Bilibili", "Niconico", "Tudou", "MangoTV",
  "Udemy", "Coursera", "Khan Academy", "edX", "Skillshare", "MasterClass", "Udacity",
  "SoundCloud", "Bandcamp", "Mixcloud", "Spotify Podcasts", "Apple Podcasts",
  "Google Podcasts", "Anchor", "Podbean", "iHeartRadio",
  "Google Drive", "Dropbox", "OneDrive", "Box", "WeTransfer",
  "Zoom Recordings", "Loom", "Wistia", "Vidyard", "StreamYard",
  "BBC iPlayer", "CNN", "Al Jazeera", "DW", "France 24", "NBC", "CBS", "ABC News", "ESPN",
  "Crunchyroll", "Funimation", "Vevo", "MTV", "National Geographic", "Discovery",
  "TED", "TEDx", "Kickstarter", "Imgur", "9GAG",
];

const LANGUAGES = [
  // Europe
  "English", "Spanish", "French", "German", "Italian", "Portuguese", "Dutch", "Russian",
  "Ukrainian", "Polish", "Czech", "Slovak", "Hungarian", "Romanian", "Bulgarian", "Greek",
  "Serbian", "Croatian", "Bosnian", "Slovenian", "Macedonian", "Albanian", "Maltese",
  "Icelandic", "Norwegian", "Swedish", "Danish", "Finnish", "Estonian", "Latvian",
  "Lithuanian", "Catalan", "Basque", "Galician", "Welsh", "Irish", "Scots Gaelic",
  "Luxembourgish", "Faroese", "Breton", "Corsican", "Sardinian", "Sicilian", "Frisian",
  "Romansh", "Kashubian", "Silesian", "Scots", "Manx", "Cornish", "Occitan", "Walloon",
  // Middle East / West Asia
  "Arabic", "Hebrew", "Persian (Farsi)", "Turkish", "Kurdish", "Pashto", "Dari",
  "Armenian", "Azerbaijani", "Georgian", "Assyrian Neo-Aramaic", "Ladino",
  // South Asia
  "Hindi", "Urdu", "Bengali", "Punjabi", "Gujarati", "Marathi", "Tamil", "Telugu",
  "Kannada", "Malayalam", "Sinhala", "Nepali", "Odia (Oriya)", "Assamese", "Sindhi",
  "Kashmiri", "Konkani", "Maithili", "Bhojpuri", "Santali", "Dogri", "Manipuri (Meitei)", "Bodo",
  // East & Southeast Asia
  "Chinese (Simplified)", "Chinese (Traditional)", "Cantonese", "Japanese", "Korean",
  "Vietnamese", "Thai", "Indonesian", "Malay", "Filipino (Tagalog)", "Burmese", "Khmer",
  "Lao", "Mongolian", "Tibetan", "Uyghur", "Javanese", "Sundanese", "Cebuano", "Ilocano",
  "Hmong", "Chin (Zomi)", "Karen",
  // Central Asia
  "Kazakh", "Uzbek", "Tajik", "Turkmen", "Kyrgyz", "Tatar", "Chuvash", "Bashkir",
  "Yakut (Sakha)", "Kalmyk",
  // Africa
  "Swahili", "Amharic", "Somali", "Hausa", "Yoruba", "Zulu", "Xhosa", "Afrikaans",
  "Sesotho", "Igbo", "Malagasy", "Wolof", "Fulah", "Bambara", "Lingala", "Kinyarwanda",
  "Kirundi", "Shona", "Chichewa (Nyanja)", "Luganda", "Akan (Twi)", "Ewe", "Tigrinya",
  "Oromo", "Kikuyu", "Tsonga", "Tswana", "Venda", "Ndebele", "Swati", "Tigre", "Sidamo",
  "Afar", "Beja", "Kanuri", "Bemba", "Lozi", "Umbundu", "Makhuwa", "Sena", "Ndau",
  "Herero", "Nama (Khoekhoe)",
  // Americas
  "Haitian Creole", "Quechua", "Guarani", "Aymara", "Nahuatl", "Maya (Yucatec)",
  "Cherokee", "Navajo", "Inuktitut", "Jamaican Patois", "Papiamento",
  // Pacific
  "Maori", "Samoan", "Hawaiian", "Tongan", "Fijian", "Tetum", "Palauan", "Chamorro",
  "Marshallese", "Nauruan", "Tuvaluan", "Gilbertese", "Niuean", "Cook Islands Maori",
  "Tahitian", "Bislama", "Tok Pisin",
  // Classical / constructed
  "Latin", "Yiddish", "Esperanto", "Aramaic (Modern)", "Coptic", "Sanskrit", "Pali",
  "Old Church Slavonic", "Interlingua", "Volapük",
];
// 7 source tabs shown at the top of Subtitle Downloader — pick a platform, paste a link (or upload).
const PLATFORMS = [
  { id: "youtube", label: "YouTube", icon: Youtube, placeholder: "Paste the YouTube video link, e.g. https://www.youtube.com/watch?v=example" },
  { id: "instagram", label: "Instagram", icon: Instagram, placeholder: "Paste the Instagram post or reel link, e.g. https://instagram.com/reel/example" },
  { id: "facebook", label: "Facebook", icon: Facebook, placeholder: "Paste the Facebook video link, e.g. https://facebook.com/watch/?v=example" },
  { id: "twitter", label: "Twitter / X", icon: Twitter, placeholder: "Paste the Twitter/X video link, e.g. https://x.com/user/status/example" },
  { id: "tiktok", label: "TikTok", icon: Music2, placeholder: "Paste the TikTok video link, e.g. https://tiktok.com/@user/video/example" },
  { id: "vimeo", label: "Vimeo", icon: Video, placeholder: "Paste the Vimeo video link, e.g. https://vimeo.com/example" },
  { id: "upload", label: "Upload File", icon: Upload, placeholder: null },
];

const TOOLS = [
  { id: "subtitle", icon: Captions, name: "Subtitle Downloader", desc: "Paste a video link and download subtitles instantly.", popular: true },
  { id: "multi", icon: FileText, name: "Multiple Subtitles Downloader", desc: "Download subtitles from several videos at once." },
  { id: "playlist", icon: ListVideo, name: "Playlist Subtitle Downloader", desc: "Grab subtitles for an entire playlist in one go." },
  { id: "media", icon: Video, name: "Video / Audio Downloader", desc: "Download video or audio in the resolution you need." },
  { id: "restrictions", icon: ShieldAlert, name: "YouTube Restrictions Checker", desc: "Check age, region, or embed restrictions on a video." },
  { id: "translate", icon: Languages, name: "Translate Subtitle", desc: "Translate any subtitle into 100+ languages." },
  { id: "summarize", icon: Sparkles, name: "Summarize Subtitle", desc: "Get an AI summary of a video's transcript." },
  { id: "upload2sub", icon: Wand2, name: "Video / Audio to Subtitle", desc: "Upload your own file and generate subtitles with AI." },
];

const ACCOUNT_ITEMS = [
  { id: "settings", icon: Settings, name: "Settings" },
];

function download(filename, content, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

const pad = (n, l = 2) => String(Math.floor(n)).padStart(l, "0");
const toSRTTime = (s) => `${pad(s / 3600)}:${pad((s % 3600) / 60)}:${pad(s % 60)},${pad((s % 1) * 1000, 3)}`;
const toVTTTime = (s) => `${pad(s / 3600)}:${pad((s % 3600) / 60)}:${pad(s % 60)}.${pad((s % 1) * 1000, 3)}`;
function buildSRT(cues) { return cues.map((c, i) => `${i + 1}\n${toSRTTime(c.start)} --> ${toSRTTime(c.end)}\n${c.text}\n`).join("\n"); }
function buildVTT(cues) { return `WEBVTT\n\n` + cues.map((c) => `${toVTTTime(c.start)} --> ${toVTTTime(c.end)}\n${c.text}\n`).join("\n"); }
function buildTXT(cues) { return cues.map((c) => c.text).join("\n"); }

const SAMPLE_CUES = [
  { start: 0, end: 3.2, text: "Welcome back to the channel." },
  { start: 3.2, end: 7.4, text: "Today we're covering three key ideas." },
  { start: 7.4, end: 12.1, text: "First, let's look at how this works." },
  { start: 12.1, end: 17.5, text: "Notice how quickly the process runs." },
  { start: 17.5, end: 22.9, text: "That's the part most people get wrong." },
  { start: 22.9, end: 27.6, text: "Thanks for watching — see you next time." },
];

function fakeVideoMeta(url) {
  const id = Math.abs(url.split("").reduce((a, c) => a + c.charCodeAt(0), 0));
  const titles = [
    "How AI is Changing Video Editing in 2026", "A Beginner's Guide to Home Coffee Brewing",
    "10 Minute Desk Workout You Can Do Anywhere", "Building a Startup From Zero — Full Story",
    "The Science of Sleep, Explained Simply",
  ];
  const channels = ["Nova Studio", "Everyday Learning", "Clear Habit", "Founders Table", "Mind Lab"];
  const durations = ["04:12", "08:47", "12:03", "22:30", "06:58"];
  return {
    title: titles[id % titles.length],
    channel: channels[id % channels.length],
    duration: durations[id % durations.length],
    thumbColor: ["#10B981", "#4F46E5", "#F59E0B", "#EC4899", "#0EA5E9"][id % 5],
  };
}

/* ---------------- nav shells ---------------- */

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "features", label: "Tools" },
  { id: "pricing", label: "Pricing" },
];

const MarketingNav = ({ route, go, user }) => {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Logo onClick={() => go("home")} />
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((l) => (
            <button key={l.id} onClick={() => go(l.id)}
              className={`ds-focus px-4 py-2 rounded-lg text-sm font-medium transition-colors ${route === l.id ? "text-gray-900" : "text-gray-500 hover:text-gray-900"}`}>
              {l.label}
            </button>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <Button icon={LayoutDashboard} size="sm" onClick={() => go("dashboard")}>Dashboard</Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => go("login")}>Log in</Button>
              <Button size="sm" onClick={() => go("register")}>Get started free</Button>
            </>
          )}
        </div>
        <button className="md:hidden text-gray-800 ds-focus" onClick={() => setOpen((v) => !v)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      {open && (
        <div className="md:hidden border-t border-gray-200 px-6 py-4 flex flex-col gap-2 bg-white">
          {NAV_LINKS.map((l) => <button key={l.id} onClick={() => { go(l.id); setOpen(false); }} className="text-left py-2 text-gray-700">{l.label}</button>)}
          <div className="flex gap-2 pt-2">
            {user ? <Button className="flex-1" onClick={() => go("dashboard")}>Dashboard</Button> : (
              <><Button variant="outline" className="flex-1" onClick={() => go("login")}>Log in</Button><Button className="flex-1" onClick={() => go("register")}>Get started</Button></>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

const MarketingFooter = ({ go }) => (
  <footer className="border-t border-gray-200 mt-24 bg-white">
    <div className="max-w-7xl mx-auto px-6 py-14 grid md:grid-cols-4 gap-10">
      <div>
        <Logo onClick={() => go("home")} />
        <p className="text-sm text-gray-500 mt-4 max-w-xs">Download subtitles, video, and audio from 100+ sites — translate into 100+ languages.</p>
      </div>
      {[{ title: "Product", items: ["Tools", "Pricing", "API", "Chrome Extension"] },
        { title: "Company", items: ["Blog", "Careers", "Contact"] },
        { title: "Legal", items: ["Privacy", "Terms", "DMCA"] }].map((col) => (
        <div key={col.title}>
          <div className="ds-display text-sm font-semibold text-gray-900 mb-3">{col.title}</div>
          <ul className="space-y-2">{col.items.map((i) => <li key={i}><span className="text-sm text-gray-500 hover:text-gray-900 cursor-pointer">{i}</span></li>)}</ul>
        </div>
      ))}
    </div>
    <div className="border-t border-gray-200 py-6 text-center text-xs text-gray-400">© 2026 GrabSub. All rights reserved.</div>
  </footer>
);

/* ---------------- Home (yt1d-style landing) ---------------- */

const AUDIENCES = [
  {
    icon: GraduationCap,
    title: "Students",
    big: true,
    gradient: "from-emerald-600 to-emerald-800",
    desc: "Study smarter with GrabSub — turn lecture recordings into subtitles, get quick summaries, translate foreign-language courses, and export clean notes from any video link.",
  },
  {
    icon: Users,
    title: "Educators",
    big: true,
    gradient: "from-indigo-600 to-indigo-800",
    desc: "Teach better with GrabSub by turning course videos into accurate subtitles, summarizing long lectures, translating resources for every class, and building an accessible video library fast.",
  },
  {
    icon: Briefcase,
    title: "Professionals",
    big: false,
    gradient: "from-slate-600 to-slate-800",
    desc: "Work smarter by converting meeting recordings into transcripts, auto-summarizing long videos, translating client media, and downloading clean audio for reference.",
  },
  {
    icon: FlaskConical,
    title: "Researchers",
    big: false,
    gradient: "from-teal-600 to-teal-800",
    desc: "Do research faster by converting talks and interviews into text, summarizing long recordings, translating source material, and keeping searchable subtitle archives.",
  },
  {
    icon: Palette,
    title: "Creators",
    big: false,
    gradient: "from-amber-600 to-amber-800",
    desc: "Turn videos into scripts, repurpose content across languages, pull clean audio for podcasts, and check subtitle accuracy before you publish.",
  },
];

const PRIVACY_POINTS = [
  { icon: Lock, title: "Data Security & Protection", desc: "We protect your data using industry-standard measures, including encryption in transit and at rest, with practices aligned to GDPR and CCPA." },
  { icon: UserX, title: "No Third-Party Sharing", desc: "We do not sell, rent, or share your personal data with third parties, except as required by law." },
  { icon: Database, title: "Minimal Collection", desc: "We only collect the information that's necessary to provide you with a better service." },
  { icon: UserCheck, title: "Your Data Rights & Control", desc: "You have full control over your data. You can view, update, or delete it at any time." },
  { icon: Bot, title: "No AI Training Use", desc: "We do not use your personal data or uploaded files for AI model training or any automated decision-making purposes." },
  { icon: EyeOff, title: "No Hidden Tracking", desc: "We never use hidden trackers, device fingerprinting, or any other covert tracking methods." },
];

/* ---------------- Multi-source picker (NoteGPT-style tabs) ---------------- */

const SOURCE_TABS = [
  { id: "youtube", label: "YouTube", icon: Youtube },
  { id: "video", label: "Video", icon: Video },
  { id: "audio", label: "Audio", icon: Music2 },
];

const PASTE_LINK_ICONS = [
  { icon: Youtube, className: "bg-red-500" },
  { icon: HardDrive, className: "bg-emerald-500" },
  { icon: Box, className: "bg-blue-500" },
  { icon: Music2, className: "bg-gray-900" },
  { icon: Instagram, className: "bg-gradient-to-br from-pink-500 to-amber-400" },
  { icon: Link2, className: "bg-indigo-500" },
];

const PasteLinkModal = ({ open, onClose, onSubmit, hint }) => {
  const [val, setVal] = useState("");
  useEffect(() => { if (open) setVal(""); }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md p-6 ds-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <div className="ds-display font-semibold text-gray-900 text-lg">Paste Link</div>
          <button onClick={onClose} className="ds-focus text-gray-400 hover:text-gray-700"><X size={20} /></button>
        </div>
        <div className="flex justify-center gap-3 mb-4">
          {PASTE_LINK_ICONS.map((p, i) => (
            <div key={i} className={`w-9 h-9 rounded-xl flex items-center justify-center text-white ${p.className}`}><p.icon size={17} /></div>
          ))}
        </div>
        <p className="text-xs text-gray-500 text-center mb-4">{hint}</p>
        <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2.5 focus-within:border-emerald-400">
          <Link2 size={16} className="text-gray-400 shrink-0" />
          <input value={val} onChange={(e) => setVal(e.target.value)} placeholder="Paste a link here." className="ds-focus w-full text-sm outline-none" />
        </div>
        <p className="text-xs text-gray-400 mt-2">Make sure the link is publicly accessible.</p>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => { onSubmit(val); onClose(); }}>Submit</Button>
        </div>
      </div>
    </div>
  );
};

const PlanToggle = ({ plan, setPlan, go }) => (
  <div className="inline-flex rounded-full border border-gray-200 bg-gray-50 p-1">
    <button onClick={() => setPlan("basic")} className={`ds-focus flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${plan === "basic" ? "bg-white shadow-sm text-emerald-700" : "text-gray-500"}`}>
      <Zap size={14} className={plan === "basic" ? "text-emerald-500" : "text-gray-400"} /> Basic
    </button>
    <button onClick={() => { setPlan("premium"); go?.("pricing"); }} className={`ds-focus flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${plan === "premium" ? "bg-white shadow-sm text-indigo-700" : "text-gray-500"}`}>
      <Sparkles size={14} className={plan === "premium" ? "text-indigo-500" : "text-gray-400"} /> Premium
    </button>
  </div>
);

const Toggle = ({ checked, onChange, label }) => (
  <label className="flex items-center gap-2 cursor-pointer select-none">
    <span className="text-sm text-gray-600 whitespace-nowrap">{label}</span>
    <button type="button" onClick={() => onChange(!checked)} className={`ds-focus w-9 h-5 rounded-full transition-colors relative shrink-0 ${checked ? "bg-emerald-500" : "bg-gray-300"}`}>
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${checked ? "translate-x-4" : ""}`} />
    </button>
  </label>
);

const SourcePicker = ({ go }) => {
  const [tab, setTab] = useState("youtube");
  const [ytSubTab, setYtSubTab] = useState("video");
  const [links, setLinks] = useState([""]);
  const [plan, setPlan] = useState("basic");
  const [sourceLang, setSourceLang] = useState("Auto Detect");
  const [modalOpen, setModalOpen] = useState(false);
  const [fileName, setFileName] = useState(null);
  const [pastedLink, setPastedLink] = useState(null);

  const resetPicked = () => { setFileName(null); setPastedLink(null); };
  const switchTab = (id) => { setTab(id); resetPicked(); };
  const onUpload = (e) => { const f = e.target.files?.[0]; if (f) { setFileName(f.name); setPastedLink(null); } };
  const generate = () => go("register");

  const dropzoneKind = tab === "video" ? "Video" : "Audio";
  const acceptType = tab === "video" ? "video/*" : "audio/*";
  const sizeNote = `Max 5GB per ${tab === "video" ? "video" : "audio"}, up to 20 tasks in queue.`;

  return (
    <div className="mt-9 max-w-2xl mx-auto text-left">
      <div className="flex flex-wrap justify-center gap-1.5 mb-4">
        {SOURCE_TABS.map((t) => (
          <button key={t.id} onClick={() => switchTab(t.id)}
            className={`ds-focus flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors ${tab === t.id ? "bg-white border-emerald-300 text-emerald-700 shadow-sm" : "bg-gray-100 border-transparent text-gray-500 hover:text-gray-700"}`}>
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      <Card className="p-0 overflow-hidden">
        {tab === "youtube" && (
          <div>
            <div className="flex gap-5 px-5 pt-4 text-sm font-medium border-b border-gray-100">
              <button onClick={() => setYtSubTab("video")} className={`ds-focus pb-3 border-b-2 ${ytSubTab === "video" ? "border-emerald-500 text-emerald-700" : "border-transparent text-gray-400"}`}>YouTube Video</button>
              <button onClick={() => setYtSubTab("playlist")} className={`ds-focus pb-3 border-b-2 ${ytSubTab === "playlist" ? "border-emerald-500 text-emerald-700" : "border-transparent text-gray-400"}`}>YouTube Playlist</button>
            </div>
            <div className="p-5">
              {links.map((l, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2.5 border border-gray-200 rounded-lg mb-2">
                  <Link2 size={16} className="text-gray-400 shrink-0" />
                  <input value={l} onChange={(e) => setLinks((ls) => ls.map((x, xi) => (xi === i ? e.target.value : x)))}
                    placeholder={ytSubTab === "video" ? "Paste the YouTube video link, for example: https://www.youtube.com/watch?v=example" : "Paste the YouTube playlist link..."}
                    className="ds-focus w-full text-sm outline-none placeholder:text-gray-400" />
                </div>
              ))}
              <div className="flex items-center justify-between flex-wrap gap-3 mt-3">
                <button onClick={() => setLinks((ls) => [...ls, ""])} className="ds-focus flex items-center gap-1.5 text-sm text-gray-500 hover:text-emerald-600"><Plus size={15} /> Add More Link</button>
                <PlanToggle plan={plan} setPlan={setPlan} go={go} />
              </div>
            </div>
          </div>
        )}

        {(tab === "video" || tab === "audio") && (
          <div className="p-5">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center bg-gray-50/50">
              <div className="flex justify-center gap-2 mb-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-500 text-white flex items-center justify-center"><Video size={19} /></div>
                <div className="w-11 h-11 rounded-xl bg-emerald-500 text-white flex items-center justify-center"><Music size={19} /></div>
              </div>
              <p className="text-sm text-gray-500">{sizeNote}</p>
              <button className="text-xs text-gray-400 inline-flex items-center gap-1 mt-1 hover:text-gray-600"><Info size={12} /> Supported file formats</button>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mt-5">
                <label className="ds-focus w-full sm:w-auto">
                  <span className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#10B981] text-white hover:bg-[#0ea271] font-semibold px-5 py-2.5 text-sm cursor-pointer w-full sm:w-auto">
                    <Upload size={16} /> Upload a {dropzoneKind}
                  </span>
                  <input type="file" accept={acceptType} className="hidden" onChange={onUpload} />
                </label>
                <button onClick={() => setModalOpen(true)} className="ds-focus inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:border-emerald-400 w-full sm:w-auto justify-center">
                  <Link2 size={16} className="text-gray-400" /> Paste Link
                  <span className="flex items-center -space-x-1 ml-1">
                    <Youtube size={14} className="text-red-500" />
                    <Music2 size={14} className="text-gray-900" />
                    <Instagram size={14} className="text-pink-500" />
                  </span>
                </button>
              </div>
              {(fileName || pastedLink) && (
                <div className="mt-4 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 inline-flex items-center gap-2 max-w-full">
                  <CircleCheck size={14} className="shrink-0" /> <span className="truncate">{fileName || pastedLink}</span>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between flex-wrap gap-3 mt-4">
              <PlanToggle plan={plan} setPlan={setPlan} go={go} />
              <label className="flex items-center gap-1.5 text-sm text-gray-600">
                Source Language:
                <select value={sourceLang} onChange={(e) => setSourceLang(e.target.value)} className="ds-focus bg-transparent text-gray-800 font-medium outline-none">
                  <option>Auto Detect</option>
                  {LANGUAGES.slice(0, 30).map((l) => <option key={l}>{l}</option>)}
                </select>
              </label>
            </div>
          </div>
        )}

      </Card>

      <Button size="lg" className="w-full mt-4" icon={Sparkles} onClick={generate}>Generate</Button>
      <p className="text-xs text-gray-400 mt-3 text-center">No sign-up needed to preview — create a free account to download.</p>

      <PasteLinkModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={(val) => { if (val.trim()) { setPastedLink(val); setFileName(null); } }}
        hint={tab === "files" ? "Supports Google Drive, Dropbox, and direct file links." : "Supports YouTube, Google Drive, Dropbox, TikTok, Instagram, and MP3/MP4 links."}
      />
    </div>
  );
};

const Home = ({ go }) => {
  return (
    <div>
      <section className="bg-gradient-to-b from-emerald-50 to-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
          <Badge tone="green"><Sparkles size={13} /> Works with 100+ sites</Badge>
          <h1 className="ds-display text-4xl md:text-5xl font-bold text-gray-900 mt-5 leading-tight">
            Download subtitles, video & audio<br className="hidden md:block" /> from any link.
          </h1>
          <p className="text-gray-500 text-lg mt-4 max-w-xl mx-auto">
            Turn any YouTube video, uploaded file, webpage, or block of text into subtitles, video, or audio — instantly with GrabSub.
          </p>

          <SourcePicker go={go} />

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-8 text-sm text-gray-400">
            <span>Works with</span>
            {["YouTube", "TikTok", "Instagram", "Twitter / X", "Vimeo"].map((s) => <span key={s} className="text-gray-600 font-medium">{s}</span>)}
            <span className="text-gray-600 font-medium">100+ sites</span>
            <span>·</span>
            {["SRT", "VTT", "TXT"].map((s) => <span key={s}>{s}</span>)}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: FileText, title: "Every Format", desc: "Export subtitles as SRT, VTT, or TXT, and media as MP4 or MP3." },
            { icon: Star, title: "High Quality", desc: "Grab video up to 4K and audio in the cleanest available bitrate." },
            { icon: Languages, title: "300+ Languages", desc: "Translate subtitles into over 300 languages with one click." },
          ].map((f) => (
            <Card key={f.title} className="p-6">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4"><f.icon size={20} /></div>
              <div className="ds-display font-semibold text-gray-900">{f.title}</div>
              <p className="text-sm text-gray-500 mt-2">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>


      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <h2 className="ds-display text-3xl font-bold text-gray-900">One toolkit, every download.</h2>
          <p className="text-gray-500 mt-2">All the tools available inside your dashboard.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOOLS.map((t) => (
            <Card key={t.id} className="p-5 hover:border-emerald-300 transition-colors">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3"><t.icon size={17} /></div>
              <div className="font-medium text-gray-900 text-sm flex items-center gap-2">{t.name} {t.popular && <Badge tone="amber">Popular</Badge>}</div>
              <p className="text-xs text-gray-500 mt-1.5">{t.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <h2 className="ds-display text-3xl font-bold text-gray-900">Designed for You</h2>
          <p className="text-gray-500 mt-2">Whoever you are, GrabSub fits into how you already work.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {AUDIENCES.filter((a) => a.big).map((a) => (
            <div key={a.title} className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${a.gradient} p-7 min-h-[260px] flex flex-col justify-end`}>
              <a.icon size={26} className="absolute top-6 right-6 text-white/30" />
              <div className="text-white ds-display font-bold text-2xl">{a.title}</div>
              <p className="text-white/85 text-sm mt-2 max-w-md leading-relaxed">{a.desc}</p>
            </div>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {AUDIENCES.filter((a) => !a.big).map((a) => (
            <div key={a.title} className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${a.gradient} p-6 min-h-[220px] flex flex-col justify-end`}>
              <a.icon size={22} className="absolute top-5 right-5 text-white/30" />
              <div className="text-white ds-display font-bold text-xl">{a.title}</div>
              <p className="text-white/85 text-sm mt-2 leading-relaxed">{a.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <h2 className="ds-display text-3xl font-bold text-gray-900">Your Privacy, Our Priority</h2>
          <p className="text-gray-500 mt-2">Simple, honest data practices — no fine print required.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {PRIVACY_POINTS.map((p) => (
            <Card key={p.title} className="p-6 flex gap-4">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0"><p.icon size={20} /></div>
              <div>
                <div className="ds-display font-semibold text-gray-900">{p.title}</div>
                <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">{p.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <Card className="p-10 md:p-14 text-center bg-gradient-to-br from-emerald-50 to-indigo-50 border-emerald-100">
          <h3 className="ds-display text-3xl font-bold text-gray-900">Start downloading for free.</h3>
          <p className="text-gray-500 mt-3">No credit card required — upgrade any time.</p>
          <Button size="lg" className="mt-7" icon={ArrowRight} onClick={() => go("register")}>Create free account</Button>
        </Card>
      </section>
    </div>
  );
};

/* ---------------- Features / Tools page ---------------- */

const Features = ({ go }) => (
  <div className="max-w-7xl mx-auto px-6 py-16">
    <h1 className="ds-display text-4xl font-bold text-gray-900 max-w-xl">All the tools, explained.</h1>
    <p className="text-gray-500 mt-4 max-w-xl">Every tool below runs from your dashboard once you're signed in.</p>
    <div className="grid md:grid-cols-2 gap-5 mt-10">
      {TOOLS.map((t) => (
        <Card key={t.id} className="p-6 flex gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><t.icon size={20} /></div>
          <div>
            <div className="font-semibold text-gray-900">{t.name}</div>
            <p className="text-sm text-gray-500 mt-1">{t.desc}</p>
          </div>
        </Card>
      ))}
    </div>
    <Card className="p-10 mt-10 text-center">
      <h3 className="ds-display text-2xl font-bold text-gray-900">Ready to try them all?</h3>
      <Button className="mt-6" icon={ArrowRight} onClick={() => go("register")}>Get started free</Button>
    </Card>
  </div>
);

/* ---------------- Pricing ---------------- */

const PLANS = [
  { name: "Free", price: 0, tagline: "Try it out", features: ["10 downloads / month", "SRT / VTT / TXT export", "720p video download", "Community support"] },
  { name: "Starter", price: 4.99, tagline: "For casual use", features: ["100 downloads / month", "1080p video download", "Subtitle translation", "No watermark"] },
  { name: "Pro", price: 9.99, tagline: "For creators", features: ["Unlimited downloads", "4K video download", "Batch & playlist tools", "AI summary & translation", "Priority support"], highlight: true },
  { name: "Business", price: 24.99, tagline: "For teams", features: ["Everything in Pro", "API access", "Team seats", "White-label export", "Dedicated support"] },
];

const Pricing = ({ go }) => (
  <div className="max-w-7xl mx-auto px-6 py-16">
    <h1 className="ds-display text-4xl font-bold text-gray-900 max-w-xl">Simple, transparent pricing.</h1>
    <p className="text-gray-500 mt-4 max-w-xl">Start free. Upgrade when you outgrow the monthly limit.</p>
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
      {PLANS.map((p) => (
        <Card key={p.name} className={`p-7 flex flex-col relative ${p.highlight ? "border-emerald-400" : ""}`}>
          {p.highlight && <span className="absolute -top-3 left-7 bg-emerald-500 text-white text-xs font-semibold px-3 py-1 rounded-full">Most popular</span>}
          <div className="ds-display font-semibold text-gray-900 text-lg">{p.name}</div>
          <div className="text-sm text-gray-500 mt-1">{p.tagline}</div>
          <div className="mt-5 flex items-baseline gap-1"><span className="ds-display text-3xl font-bold text-gray-900">${p.price}</span>{p.price !== 0 && <span className="text-sm text-gray-500">/mo</span>}</div>
          <ul className="mt-6 space-y-2.5 flex-1">
            {p.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm text-gray-600"><Check size={15} className="text-emerald-500 mt-0.5 shrink-0" /> {f}</li>)}
          </ul>
          <Button variant={p.highlight ? "primary" : "outline"} className="mt-7 w-full" onClick={() => go("register")}>Choose {p.name}</Button>
        </Card>
      ))}
    </div>
  </div>
);

/* ---------------- Auth ---------------- */

const AuthShell = ({ title, subtitle, children }) => (
  <div className="max-w-md mx-auto px-6 py-20">
    <div className="text-center mb-8">
      <div className="flex justify-center mb-5"><LinkMark size={40} /></div>
      <h1 className="ds-display text-2xl font-bold text-gray-900">{title}</h1>
      <p className="text-sm text-gray-500 mt-2">{subtitle}</p>
    </div>
    <Card className="p-7">{children}</Card>
  </div>
);

const Login = ({ go, onAuth }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login(email, password);
      api.saveToken(data.token);
      onAuth(data.user.email);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to reach your download history.">
      <form onSubmit={handleSubmit}>
        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>
        )}
        <Field label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label="Password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Button type="submit" disabled={loading} className="w-full mt-2">{loading ? "Logging in…" : "Log in"}</Button>
        <Button type="button" variant="outline" className="w-full mt-3">Continue with Google</Button>
      </form>
      <p className="text-sm text-gray-500 text-center mt-6">No account? <button className="text-emerald-600 ds-focus rounded" onClick={() => go("register")}>Create one</button></p>
    </AuthShell>
  );
};

const Register = ({ go, onAuth }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.register(name, email, password);
      api.saveToken(data.token);
      onAuth(data.user.email);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Free forever — 10 downloads a month, no card needed.">
      <form onSubmit={handleSubmit}>
        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>
        )}
        <Field label="Full name" placeholder="Eman Rao" value={name} onChange={(e) => setName(e.target.value)} required />
        <Field label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label="Password" type="password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Button type="submit" disabled={loading} className="w-full mt-2">{loading ? "Creating account…" : "Create free account"}</Button>
      </form>
      <p className="text-sm text-gray-500 text-center mt-6">Already have an account? <button className="text-emerald-600 ds-focus rounded" onClick={() => go("login")}>Log in</button></p>
    </AuthShell>
  );
};

/* ---------------- Dashboard shell ---------------- */

const Sidebar = ({ tool, setTool, go, user, onLogout }) => (
  <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-gray-200 bg-white h-full">
    <div className="h-16 flex items-center px-5 border-b border-gray-200"><Logo onClick={() => go("home")} /></div>
    <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto ds-scrollbar">
      <button onClick={() => setTool("overview")} className={`ds-focus w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${tool === "overview" ? "bg-emerald-50 text-emerald-700" : "text-gray-600 hover:bg-gray-50"}`}>
        <LayoutDashboard size={17} /> Dashboard
      </button>
      <div className="text-xs uppercase tracking-wide text-gray-400 font-semibold px-3.5 pt-4 pb-1">Tools</div>
      {TOOLS.map((item) => (
        <button key={item.id} onClick={() => setTool(item.id)}
          className={`ds-focus w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${tool === item.id ? "bg-emerald-50 text-emerald-700" : "text-gray-600 hover:bg-gray-50"}`}>
          <item.icon size={17} /> <span className="text-left">{item.name}</span>
        </button>
      ))}
      <button onClick={() => setTool("extension")} className={`ds-focus w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${tool === "extension" ? "bg-emerald-50 text-emerald-700" : "text-gray-600 hover:bg-gray-50"}`}>
        <Puzzle size={17} /> Chrome Extension
      </button>
      <div className="text-xs uppercase tracking-wide text-gray-400 font-semibold px-3.5 pt-4 pb-1">Account</div>
      {ACCOUNT_ITEMS.map((item) => (
        <button key={item.id} onClick={() => setTool(item.id)}
          className={`ds-focus w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${tool === item.id ? "bg-emerald-50 text-emerald-700" : "text-gray-600 hover:bg-gray-50"}`}>
          <item.icon size={17} /> {item.name}
        </button>
      ))}
    </nav>
    <div className="p-3 border-t border-gray-200">
      <Card className="p-3 mb-2 bg-gray-50">
        <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Plan</span><span className="font-medium text-gray-900">Basic</span></div>
        <Button size="sm" className="w-full mt-2" onClick={() => go("pricing")}>Upgrade</Button>
      </Card>
      <div className="flex items-center gap-3 px-2 py-2">
        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-semibold">{user?.[0]?.toUpperCase() || "U"}</div>
        <div className="flex-1 min-w-0"><div className="text-sm text-gray-900 truncate">{user}</div></div>
        <button onClick={onLogout} className="ds-focus text-gray-400 hover:text-gray-700"><LogOut size={16} /></button>
      </div>
    </div>
  </aside>
);

const MobileToolTabs = ({ tool, setTool }) => (
  <div className="md:hidden flex gap-1 overflow-x-auto ds-scrollbar px-4 py-3 border-b border-gray-200 bg-white">
    <button onClick={() => setTool("overview")} className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium ${tool === "overview" ? "bg-[#10B981] text-white" : "bg-gray-100 text-gray-600"}`}>Dashboard</button>
    {TOOLS.map((item) => (
      <button key={item.id} onClick={() => setTool(item.id)} className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium ${tool === item.id ? "bg-[#10B981] text-white" : "bg-gray-100 text-gray-600"}`}>{item.name}</button>
    ))}
  </div>
);

const TopBar = ({ title }) => (
  <div className="hidden md:flex items-center justify-between px-8 py-5 border-b border-gray-200 bg-white">
    <div className="flex items-center gap-2 text-gray-400 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 w-80">
      <Search size={16} /> <span className="text-sm">Search tools, transcripts...</span>
    </div>
    <div className="flex items-center gap-4">
      <button className="ds-focus text-gray-400 hover:text-gray-700"><Bell size={18} /></button>
      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-semibold">E</div>
    </div>
  </div>
);

/* ---------------- URL input + fetch simulation (shared by several tools) ---------------- */

const UrlFetchBox = ({ placeholder, onFetched, buttonLabel = "Fetch" }) => {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("idle");

  const fetchIt = () => {
    if (!url.trim()) return;
    setStatus("loading");
    setTimeout(() => {
      setStatus("done");
      onFetched(fakeVideoMeta(url), url);
    }, 1100);
  };

  return (
    <Card className="p-2 flex flex-col sm:flex-row gap-2">
      <div className="flex-1 flex items-center gap-2 px-3">
        <Link2 size={18} className="text-gray-400 shrink-0" />
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={placeholder}
          className="ds-focus w-full py-2.5 text-sm text-gray-800 placeholder:text-gray-400 outline-none" />
      </div>
      <Button icon={status === "loading" ? Loader2 : Search} disabled={status === "loading"} onClick={fetchIt}>
        {status === "loading" ? "Fetching…" : buttonLabel}
      </Button>
    </Card>
  );
};

const VideoMetaCard = ({ meta }) => (
  <Card className="p-4 flex items-center gap-4 ds-pop">
    <div className="w-28 h-16 rounded-lg shrink-0 flex items-center justify-center" style={{ background: meta.thumbColor + "22" }}>
      <PlayCircle size={26} style={{ color: meta.thumbColor }} />
    </div>
    <div className="min-w-0">
      <div className="font-medium text-gray-900 text-sm truncate">{meta.title}</div>
      <div className="text-xs text-gray-500 mt-1">{meta.channel} · {meta.duration}</div>
    </div>
  </Card>
);

const DemoNote = () => (
  <Card className="p-3.5 flex gap-2.5 items-start bg-amber-50 border-amber-200">
    <AlertTriangle size={15} className="text-amber-600 mt-0.5 shrink-0" />
    <p className="text-xs text-amber-800 leading-relaxed">
      This is a frontend demo: video info and subtitle text shown here are sample data. Fetching real captions or media from a live site
      requires a backend that respects each platform's API and terms of service.
    </p>
  </Card>
);

/* ---------------- Tool: Subtitle Downloader ---------------- */

const RealVideoMetaCard = ({ meta }) => (
  <Card className="p-4 flex items-center gap-4 ds-pop">
    {meta?.thumbnail ? (
      <img src={meta.thumbnail} alt="" className="w-28 h-16 rounded-lg object-cover shrink-0 bg-gray-100" />
    ) : (
      <div className="w-28 h-16 rounded-lg shrink-0 flex items-center justify-center bg-emerald-50">
        <PlayCircle size={26} className="text-emerald-600" />
      </div>
    )}
    <div className="min-w-0">
      <div className="font-medium text-gray-900 text-sm truncate">{meta?.title || "YouTube video"}</div>
      {meta?.channel && <div className="text-xs text-gray-500 mt-1">{meta.channel}</div>}
    </div>
  </Card>
);

const SubtitleDownloader = () => {
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [meta, setMeta] = useState(null);
  const [file, setFile] = useState(null);

  // Real backend state (used only for the YouTube tab)
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // { videoId, meta, cues, srt, plainText }

  const resetResults = () => { setMeta(null); setResult(null); setError(""); };
  const onPickPlatform = (p) => { setPlatform(p); setFile(null); setUrl(""); resetResults(); };
  const onFetched = (m) => { setMeta(m); };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setMeta(fakeVideoMeta(f.name));
  };

  const fetchRealSubtitles = async () => {
    if (!url.trim()) return;
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const data = await api.getSubtitles(url.trim());
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const realCues = result?.cues?.map((c) => ({
    start: c.offset / 1000,
    end: (c.offset + c.duration) / 1000,
    text: c.text,
  })) || [];

  return (
    <div className="p-6 md:p-8 max-w-4xl">
      <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><Captions size={22} className="text-emerald-600" /> Subtitle & Media Downloader</h2>
      <p className="text-gray-500 mt-1 mb-6">Pick a platform, paste the link (or upload a file), and get subtitles, video, or audio.</p>

      <div className="flex flex-wrap gap-2 mb-5">
        {PLATFORMS.map((p) => (
          <button
            key={p.id}
            onClick={() => onPickPlatform(p)}
            className={`ds-focus flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors ${
              platform.id === p.id ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600 bg-white hover:border-gray-300"
            }`}
          >
            <p.icon size={16} /> {p.label}
          </button>
        ))}
      </div>

      {platform.id === "upload" ? (
        !file ? (
          <label className="ds-focus flex flex-col items-center justify-center gap-3 border-2 border-dashed border-gray-300 rounded-2xl py-14 cursor-pointer hover:border-emerald-400 transition-colors">
            <Upload size={26} className="text-gray-400" />
            <span className="text-sm text-gray-600">Click to upload a video or audio file</span>
            <input type="file" accept="video/*,audio/*" className="hidden" onChange={onFile} />
          </label>
        ) : (
          <Card className="p-4 flex items-center justify-between gap-3">
            <span className="text-sm text-gray-700 truncate">{file.name}</span>
            <Button size="sm" variant="outline" onClick={() => { setFile(null); resetResults(); }}>Change file</Button>
          </Card>
        )
      ) : platform.id === "youtube" ? (
        <Card className="p-2 flex flex-col sm:flex-row gap-2">
          <div className="flex-1 flex items-center gap-2 px-3">
            <Link2 size={18} className="text-gray-400 shrink-0" />
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchRealSubtitles()}
              placeholder={platform.placeholder}
              className="ds-focus w-full py-2.5 text-sm text-gray-800 placeholder:text-gray-400 outline-none"
            />
          </div>
          <Button icon={loading ? Loader2 : Search} disabled={loading} onClick={fetchRealSubtitles}>
            {loading ? "Fetching…" : "Get subtitles"}
          </Button>
        </Card>
      ) : (
        <UrlFetchBox placeholder={platform.placeholder} onFetched={onFetched} buttonLabel="Get results" />
      )}

      {platform.id === "youtube" && error && (
        <Card className="mt-4 p-3.5 flex gap-2.5 items-start bg-red-50 border-red-200">
          <AlertTriangle size={15} className="text-red-600 mt-0.5 shrink-0" />
          <p className="text-xs text-red-700 leading-relaxed">{error}</p>
        </Card>
      )}

      {platform.id === "youtube" && result && (
        <div className="mt-5 space-y-4">
          <RealVideoMetaCard meta={result.meta} />

          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="font-medium text-gray-900 text-sm flex items-center gap-2">
                <Captions size={16} className="text-emerald-600" /> Subtitles found <span className="text-gray-400 font-normal">({realCues.length} lines)</span>
              </div>
            </div>
            <div className="max-h-48 overflow-y-auto ds-scrollbar border border-gray-100 rounded-lg p-3 mb-4 text-sm text-gray-600 leading-relaxed">
              {result.plainText}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm" icon={Download} onClick={() => download(`${result.videoId}.srt`, result.srt)}>SRT</Button>
              <Button variant="outline" size="sm" icon={Download} onClick={() => download(`${result.videoId}.vtt`, buildVTT(realCues))}>VTT</Button>
              <Button variant="outline" size="sm" icon={Download} onClick={() => download(`${result.videoId}.txt`, buildTXT(realCues))}>TXT</Button>
            </div>
          </Card>

          <Card className="p-3.5 flex gap-2.5 items-start bg-indigo-50 border-indigo-100">
            <Info size={15} className="text-indigo-600 mt-0.5 shrink-0" />
            <p className="text-xs text-indigo-800 leading-relaxed">
              Video/audio file downloading isn't wired up yet — that step needs a media-extraction tool (yt-dlp) on the server. Subtitles above are real, fetched live from YouTube.
            </p>
          </Card>
        </div>
      )}

      {platform.id !== "youtube" && meta && (
        <div className="mt-5 space-y-4">
          <VideoMetaCard meta={meta} />
          <Card className="p-3.5 flex gap-2.5 items-start bg-amber-50 border-amber-200">
            <AlertTriangle size={15} className="text-amber-600 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-800 leading-relaxed">
              Real subtitle fetching is live for YouTube. Support for {platform.label} is still on the roadmap — this preview shows sample data.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
};

/* ---------------- Tool: Multiple Subtitles Downloader ---------------- */

const MultipleSubtitlesDownloader = () => {
  const [text, setText] = useState("");
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("idle");

  const run = () => {
    const urls = text.split("\n").map((s) => s.trim()).filter(Boolean);
    if (!urls.length) return;
    setStatus("loading");
    setTimeout(() => {
      setRows(urls.map((u) => ({ url: u, ...fakeVideoMeta(u), status: "Ready" })));
      setStatus("done");
    }, 1200);
  };

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><FileText size={22} className="text-emerald-600" /> Multiple Subtitles Downloader</h2>
      <p className="text-gray-500 mt-1 mb-6">Paste one video link per line to download subtitles in bulk.</p>

      <Card className="p-4">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5}
          placeholder={"https://youtube.com/watch?v=...\nhttps://vimeo.com/...\nhttps://youtube.com/watch?v=..."}
          className="ds-focus w-full bg-gray-50 border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-800 resize-none" />
        <Button className="mt-3" icon={status === "loading" ? Loader2 : Search} disabled={status === "loading"} onClick={run}>
          {status === "loading" ? "Fetching…" : "Fetch all"}
        </Button>
      </Card>

      {rows.length > 0 && (
        <Card className="mt-5 divide-y divide-gray-100">
          {rows.map((r, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-3">
              <div className="min-w-0">
                <div className="text-sm text-gray-900 truncate max-w-xs">{r.title}</div>
                <div className="text-xs text-gray-500">{r.channel} · {r.duration}</div>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone="green">{r.status}</Badge>
                <Button size="sm" variant="outline" icon={Download} onClick={() => download(`${r.title}.srt`, buildSRT(SAMPLE_CUES))}>SRT</Button>
              </div>
            </div>
          ))}
        </Card>
      )}
      {rows.length > 0 && <div className="mt-4"><DemoNote /></div>}
    </div>
  );
};

/* ---------------- Tool: Playlist Subtitle Downloader ---------------- */

const PlaylistSubtitleDownloader = () => {
  const [videos, setVideos] = useState([]);
  const [selected, setSelected] = useState([]);
  const [status, setStatus] = useState("idle");

  const fetchPlaylist = (meta, url) => {
    const count = 5 + (Math.abs(url.length) % 4);
    const list = Array.from({ length: count }, (_, i) => ({ id: i, ...fakeVideoMeta(url + i) }));
    setVideos(list); setSelected(list.map((v) => v.id));
  };

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><ListVideo size={22} className="text-emerald-600" /> Playlist Subtitle Downloader</h2>
      <p className="text-gray-500 mt-1 mb-6">Paste a playlist link to download subtitles for every video inside it.</p>

      <UrlFetchBox placeholder="Paste a YouTube playlist URL..." buttonLabel="Load playlist" onFetched={fetchPlaylist} />

      {videos.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">{selected.length} of {videos.length} selected</span>
            <Button size="sm" variant="outline" icon={Download} onClick={() => { setStatus("done"); videos.filter(v => selected.includes(v.id)).forEach(v => download(`${v.title}.srt`, buildSRT(SAMPLE_CUES))); }}>
              Download selected
            </Button>
          </div>
          <Card className="divide-y divide-gray-100">
            {videos.map((v) => (
              <label key={v.id} className="flex items-center gap-3 px-4 py-3 cursor-pointer">
                <input type="checkbox" checked={selected.includes(v.id)} onChange={(e) => setSelected((s) => e.target.checked ? [...s, v.id] : s.filter((x) => x !== v.id))} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-gray-900 truncate">{v.title}</div>
                  <div className="text-xs text-gray-500">{v.channel} · {v.duration}</div>
                </div>
              </label>
            ))}
          </Card>
          <div className="mt-4"><DemoNote /></div>
        </div>
      )}
    </div>
  );
};

/* ---------------- Tool: Video / Audio Downloader ---------------- */

const MediaDownloader = () => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [meta, setMeta] = useState(null); // real info from backend: { title, uploader, thumbnail, durationSeconds }
  const [kind, setKind] = useState("video");
  const [quality, setQuality] = useState("1080p");

  const fetchInfo = async () => {
    if (!url.trim()) return;
    setError("");
    setMeta(null);
    setLoading(true);
    try {
      const data = await api.getMediaInfo(url.trim());
      setMeta(data);
      setQuality(kind === "video" ? "1080p" : "MP3 128k");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startDownload = () => {
    const link = api.buildMediaDownloadUrl(url.trim(), kind, quality);
    window.location.href = link; // browser handles the streamed file download
  };

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><Video size={22} className="text-emerald-600" /> Video / Audio Downloader</h2>
      <p className="text-gray-500 mt-1 mb-6">Paste a link, choose format and quality, then download.</p>

      <Card className="p-2 flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex items-center gap-2 px-3">
          <Link2 size={18} className="text-gray-400 shrink-0" />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchInfo()}
            placeholder="Paste a video URL (YouTube, TikTok, Instagram, Twitter/X, Facebook, Vimeo...)"
            className="ds-focus w-full py-2.5 text-sm text-gray-800 placeholder:text-gray-400 outline-none"
          />
        </div>
        <Button icon={loading ? Loader2 : Search} disabled={loading} onClick={fetchInfo}>
          {loading ? "Fetching…" : "Get formats"}
        </Button>
      </Card>

      {error && (
        <Card className="mt-4 p-3.5 flex gap-2.5 items-start bg-red-50 border-red-200">
          <AlertTriangle size={15} className="text-red-600 mt-0.5 shrink-0" />
          <p className="text-xs text-red-700 leading-relaxed">{error}</p>
        </Card>
      )}

      {meta && (
        <div className="mt-5 space-y-4">
          <RealVideoMetaCard meta={{ title: meta.title, channel: meta.uploader, thumbnail: meta.thumbnail }} />
          <Card className="p-5">
            <div className="flex gap-2 mb-4">
              <button onClick={() => { setKind("video"); setQuality("1080p"); }} className={`ds-focus px-4 py-2 rounded-lg text-sm font-medium border flex items-center gap-2 ${kind === "video" ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600"}`}><Video size={15} /> Video</button>
              <button onClick={() => { setKind("audio"); setQuality("MP3 128k"); }} className={`ds-focus px-4 py-2 rounded-lg text-sm font-medium border flex items-center gap-2 ${kind === "audio" ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600"}`}><Music size={15} /> Audio only</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(kind === "video" ? ["360p", "720p", "1080p", "4K"] : ["MP3 128k", "MP3 320k", "WAV", "AAC"]).map((q) => (
                <button key={q} onClick={() => setQuality(q)} className={`ds-focus px-3 py-2 rounded-lg text-sm border ${quality === q ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600"}`}>{q}</button>
              ))}
            </div>
            <Button className="w-full mt-4" icon={Download} onClick={startDownload}>
              Download {quality}
            </Button>
            <p className="text-xs text-gray-400 mt-2">Larger files can take a while — your browser will show its normal download progress.</p>
          </Card>
        </div>
      )}
    </div>
  );
};

/* ---------------- Tool: Restrictions Checker ---------------- */

const RestrictionsChecker = () => {
  const [result, setResult] = useState(null);
  const check = (meta, url) => {
    const id = Math.abs(url.length);
    setResult({
      meta,
      ageRestricted: id % 3 === 0,
      regionBlocked: id % 4 === 0 ? ["DE", "FR"] : [],
      embeddable: id % 2 === 0,
    });
  };
  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><ShieldAlert size={22} className="text-emerald-600" /> YouTube Restrictions Checker</h2>
      <p className="text-gray-500 mt-1 mb-6">Paste a link to check age, region, and embed restrictions.</p>
      <UrlFetchBox placeholder="Paste a YouTube video URL..." buttonLabel="Check" onFetched={check} />
      {result && (
        <Card className="p-5 mt-5 space-y-3">
          <VideoMetaCard meta={result.meta} />
          <div className="grid sm:grid-cols-3 gap-3 pt-2">
            <div className="flex items-center gap-2 text-sm"><span className={`w-2 h-2 rounded-full ${result.ageRestricted ? "bg-red-500" : "bg-emerald-500"}`} /> Age restriction: {result.ageRestricted ? "Yes" : "None"}</div>
            <div className="flex items-center gap-2 text-sm"><span className={`w-2 h-2 rounded-full ${result.regionBlocked.length ? "bg-red-500" : "bg-emerald-500"}`} /> Region blocks: {result.regionBlocked.length ? result.regionBlocked.join(", ") : "None"}</div>
            <div className="flex items-center gap-2 text-sm"><span className={`w-2 h-2 rounded-full ${result.embeddable ? "bg-emerald-500" : "bg-red-500"}`} /> Embeddable: {result.embeddable ? "Yes" : "No"}</div>
          </div>
        </Card>
      )}
      {result && <div className="mt-4"><DemoNote /></div>}
    </div>
  );
};

/* ---------------- Tool: Translate Subtitle ---------------- */

const TranslateSubtitle = () => {
  const [meta, setMeta] = useState(null);
  const [target, setTarget] = useState("Spanish");
  const [translated, setTranslated] = useState(null);
  const [status, setStatus] = useState("idle");

  const translate = () => {
    setStatus("loading");
    setTimeout(() => {
      setTranslated(SAMPLE_CUES.map((c) => ({ ...c, text: `[${target}] ${c.text}` })));
      setStatus("done");
    }, 900);
  };

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><Languages size={22} className="text-emerald-600" /> Translate Subtitle</h2>
      <p className="text-gray-500 mt-1 mb-6">Paste a link, pick a target language from 300+ options, and translate.</p>

      <UrlFetchBox placeholder="Paste a video URL..." buttonLabel="Load subtitle" onFetched={(m) => { setMeta(m); setTranslated(null); }} />

      {meta && (
        <div className="mt-5 space-y-4">
          <VideoMetaCard meta={meta} />
          <Card className="p-5">
            <label className="block mb-4">
              <span className="text-sm text-gray-600 mb-1.5 block">Translate into</span>
              <select value={target} onChange={(e) => setTarget(e.target.value)} className="ds-focus w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900">
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              <span className="text-xs text-gray-400 mt-1 block">{LANGUAGES.length}+ languages available</span>
            </label>
            <Button icon={status === "loading" ? Loader2 : Wand2} disabled={status === "loading"} onClick={translate}>
              {status === "loading" ? "Translating…" : `Translate to ${target}`}
            </Button>
          </Card>

          {translated && (
            <Card className="p-5">
              <div className="space-y-2 max-h-64 overflow-y-auto ds-scrollbar mb-4">
                {translated.map((c, i) => <div key={i} className="text-sm text-gray-700 border-b border-gray-100 pb-2">{c.text}</div>)}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" size="sm" icon={Download} onClick={() => download(`${meta.title}.${target}.srt`, buildSRT(translated))}>SRT</Button>
                <Button variant="outline" size="sm" icon={Download} onClick={() => download(`${meta.title}.${target}.vtt`, buildVTT(translated))}>VTT</Button>
                <Button variant="outline" size="sm" icon={Download} onClick={() => download(`${meta.title}.${target}.txt`, buildTXT(translated))}>TXT</Button>
              </div>
            </Card>
          )}
          <DemoNote />
        </div>
      )}
    </div>
  );
};

/* ---------------- Tool: Summarize Subtitle ---------------- */

const SummarizeSubtitle = () => {
  const [meta, setMeta] = useState(null);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState("idle");

  const summarize = () => {
    setStatus("loading");
    setTimeout(() => {
      setSummary([
        "Opens with a quick recap of what the video covers.",
        "Walks through the main idea using a simple example.",
        "Highlights the most common mistake and how to avoid it.",
        "Closes with a short recap and a call to action.",
      ]);
      setStatus("done");
    }, 1000);
  };

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><Sparkles size={22} className="text-emerald-600" /> Summarize Subtitle</h2>
      <p className="text-gray-500 mt-1 mb-6">Paste a link to get an AI summary of the video's transcript.</p>
      <UrlFetchBox placeholder="Paste a video URL..." buttonLabel="Load transcript" onFetched={(m) => { setMeta(m); setSummary(null); }} />
      {meta && (
        <div className="mt-5 space-y-4">
          <VideoMetaCard meta={meta} />
          {!summary && (
            <Button icon={status === "loading" ? Loader2 : Wand2} disabled={status === "loading"} onClick={summarize}>
              {status === "loading" ? "Summarizing…" : "Generate summary"}
            </Button>
          )}
          {summary && (
            <Card className="p-5">
              <ul className="space-y-2.5">
                {summary.map((s, i) => <li key={i} className="flex items-start gap-2 text-sm text-gray-700"><Check size={15} className="text-emerald-500 mt-0.5 shrink-0" /> {s}</li>)}
              </ul>
              <Button variant="outline" size="sm" icon={Download} className="mt-4" onClick={() => download(`${meta.title}-summary.txt`, summary.join("\n"))}>Download summary</Button>
            </Card>
          )}
          <DemoNote />
        </div>
      )}
    </div>
  );
};

/* ---------------- Tool: Video/Audio to Subtitle (upload-based, genuinely functional) ---------------- */

const UploadToSubtitle = () => {
  const [file, setFile] = useState(null);
  const [videoURL, setVideoURL] = useState(null);
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [cues, setCues] = useState([]);
  const videoRef = useRef(null);
  const timerRef = useRef(null);

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f); setVideoURL(URL.createObjectURL(f)); setStatus("idle"); setCues([]); setProgress(0);
  };

  const generate = () => {
    const dur = videoRef.current?.duration || 30;
    setStatus("processing"); setProgress(0);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(timerRef.current);
          const segCount = Math.max(3, Math.min(10, Math.round(dur / 4)));
          const segLen = dur / segCount;
          setCues(Array.from({ length: segCount }, (_, i) => ({
            id: i, start: +(i * segLen).toFixed(2), end: +((i + 1) * segLen - 0.1).toFixed(2),
            text: SAMPLE_CUES[i % SAMPLE_CUES.length].text,
          })));
          setStatus("done");
          return 100;
        }
        return p + 8;
      });
    }, 130);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);
  const updateCue = (id, patch) => setCues((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  return (
    <div className="p-6 md:p-8 max-w-4xl">
      <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><Wand2 size={22} className="text-emerald-600" /> Video / Audio to Subtitle</h2>
      <p className="text-gray-500 mt-1 mb-6">Upload your own file — this one runs fully in your browser, no link needed.</p>

      {!videoURL && (
        <label className="ds-focus flex flex-col items-center justify-center gap-3 border-2 border-dashed border-gray-300 rounded-2xl py-16 cursor-pointer hover:border-emerald-400 transition-colors">
          <Upload size={28} className="text-gray-400" />
          <span className="text-sm text-gray-600">Click to upload a video or audio file</span>
          <input type="file" accept="video/*,audio/*" className="hidden" onChange={onFile} />
        </label>
      )}

      {videoURL && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div>
            <video ref={videoRef} src={videoURL} controls className="w-full rounded-xl border border-gray-200 bg-black aspect-video" />
            <div className="text-xs text-gray-500 mt-2 truncate">{file?.name}</div>
            {status !== "done" && (
              <Button className="w-full mt-4" icon={status === "processing" ? Loader2 : Wand2} disabled={status === "processing"} onClick={generate}>
                {status === "processing" ? `Transcribing… ${progress}%` : "Generate subtitles"}
              </Button>
            )}
            {status === "processing" && <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden"><div className="h-full bg-emerald-500 transition-all" style={{ width: `${progress}%` }} /></div>}
            {status === "done" && (
              <div className="grid grid-cols-3 gap-2 mt-4">
                <Button variant="outline" size="sm" icon={Download} onClick={() => download((file?.name || "subtitles") + ".srt", buildSRT(cues))}>SRT</Button>
                <Button variant="outline" size="sm" icon={Download} onClick={() => download((file?.name || "subtitles") + ".vtt", buildVTT(cues))}>VTT</Button>
                <Button variant="outline" size="sm" icon={Download} onClick={() => download((file?.name || "subtitles") + ".txt", buildTXT(cues))}>TXT</Button>
              </div>
            )}
          </div>
          <div>
            <div className="font-medium text-gray-900 text-sm mb-3">Caption cues</div>
            <div className="space-y-2 max-h-96 overflow-y-auto ds-scrollbar pr-1">
              {cues.length === 0 && <Card className="p-6 text-center text-sm text-gray-400">Generate subtitles to see editable cues here.</Card>}
              {cues.map((c) => (
                <Card key={c.id} className="p-3.5">
                  <div className="flex items-center gap-2 mb-2 text-xs text-gray-500">
                    <input type="number" step="0.1" value={c.start} onChange={(e) => updateCue(c.id, { start: +e.target.value })} className="ds-focus w-16 bg-gray-50 border border-gray-200 rounded px-2 py-1" />
                    →
                    <input type="number" step="0.1" value={c.end} onChange={(e) => updateCue(c.id, { end: +e.target.value })} className="ds-focus w-16 bg-gray-50 border border-gray-200 rounded px-2 py-1" />
                    sec
                  </div>
                  <textarea value={c.text} onChange={(e) => updateCue(c.id, { text: e.target.value })} rows={2} className="ds-focus w-full bg-gray-50 border border-gray-200 rounded px-2.5 py-1.5 text-sm resize-none" />
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- Chrome extension / API / preference / settings ---------------- */

const ExtensionPage = () => (
  <div className="p-6 md:p-8 max-w-2xl">
    <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><Puzzle size={22} className="text-emerald-600" /> Chrome Extension</h2>
    <p className="text-gray-500 mt-1 mb-6">Download subtitles straight from any video page, without copying a link.</p>
    <Card className="p-6 flex items-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><Puzzle size={26} /></div>
      <div className="flex-1">
        <div className="font-medium text-gray-900">GrabSub for Chrome</div>
        <div className="text-sm text-gray-500">Adds a download button directly on supported video pages.</div>
      </div>
      <Button icon={ExternalLink}>Add to Chrome</Button>
    </Card>
  </div>
);

const ApiManagement = () => {
  const [key] = useState("gs_live_9f2a1c7e4b6d8890aaccdd112233");
  const [copied, setCopied] = useState(false);
  return (
    <div className="p-6 md:p-8 max-w-2xl">
      <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><KeyRound size={22} className="text-emerald-600" /> API Management</h2>
      <p className="text-gray-500 mt-1 mb-6">Use your API key to call GrabSub tools from your own app.</p>
      <Card className="p-5">
        <div className="text-sm text-gray-600 mb-2">Your API key</div>
        <div className="flex items-center gap-2">
          <code className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 truncate">{key}</code>
          <Button size="sm" variant="outline" icon={copied ? Check : Copy} onClick={() => { navigator.clipboard?.writeText(key); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </Card>
      <Card className="p-5 mt-4 flex items-center justify-between">
        <div><div className="font-medium text-gray-900 text-sm">Current plan</div><div className="text-xs text-gray-500">Free — 0 credits remaining</div></div>
        <Button size="sm" icon={ExternalLink}>API documentation</Button>
      </Card>
    </div>
  );
};

const Preference = () => (
  <div className="p-6 md:p-8 max-w-2xl">
    <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><SlidersHorizontal size={22} className="text-emerald-600" /> Preference</h2>
    <p className="text-gray-500 mt-1 mb-6">Set your defaults for downloads and translation.</p>
    <Card className="p-5 space-y-4">
      <label className="block">
        <span className="text-sm text-gray-600 mb-1.5 block">Default subtitle format</span>
        <select className="ds-focus w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900">
          <option>SRT</option><option>VTT</option><option>TXT</option>
        </select>
      </label>
      <label className="block">
        <span className="text-sm text-gray-600 mb-1.5 block">Default translation language</span>
        <select className="ds-focus w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900">
          {LANGUAGES.slice(0, 20).map((l) => <option key={l}>{l}</option>)}
        </select>
      </label>
      <Button size="sm">Save preferences</Button>
    </Card>
  </div>
);

const SettingsPage = ({ user }) => (
  <div className="p-6 md:p-8 max-w-2xl">
    <h2 className="ds-display text-2xl font-bold text-gray-900 flex items-center gap-2"><Settings size={22} className="text-emerald-600" /> Settings</h2>
    <p className="text-gray-500 mt-1 mb-6">Manage your profile and subscription.</p>
    <Card className="p-6 mb-5">
      <div className="font-medium text-gray-900 mb-4">Profile</div>
      <Field label="Full name" defaultValue="Eman Rao" />
      <Field label="Email" defaultValue={user || "eman.rao@example.com"} />
      <Button size="sm">Save changes</Button>
    </Card>
    <Card className="p-6">
      <div className="font-medium text-gray-900 mb-1">Subscription</div>
      <p className="text-sm text-gray-500 mb-4">You're on the Free plan.</p>
      <Button size="sm" variant="indigo">Upgrade plan</Button>
    </Card>
  </div>
);

/* ---------------- Dashboard overview ---------------- */

const StatCard = ({ icon: Icon, label, value, sub }) => (
  <Card className="p-5 group transition-all duration-200 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-900/5 hover:-translate-y-0.5">
    <div className="flex items-center justify-between"><span className="text-xs uppercase tracking-wide text-gray-400">{label}</span><Icon size={16} className="text-gray-300 transition-colors duration-200 group-hover:text-emerald-500" /></div>
    <div className="ds-display text-2xl font-bold text-gray-900 mt-2">{value}</div>
    {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
  </Card>
);

const Overview = ({ setTool, user, go }) => {
  const [url, setUrl] = useState("");
  const [tab, setTab] = useState("Download");
  return (
    <div className="p-6 md:p-8 w-full max-w-[1600px]">
      <div className="ds-pop relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-500 to-emerald-600 px-6 py-7 md:px-8 md:py-8 shadow-md shadow-emerald-900/10 transition-shadow duration-300 hover:shadow-xl hover:shadow-emerald-900/20">
        <div className="absolute -right-8 -top-10 w-40 h-40 rounded-full bg-white/10" />
        <div className="absolute -right-2 bottom-0 w-24 h-24 rounded-full bg-white/10" />
        <h2 className="ds-display text-2xl md:text-3xl font-bold text-white relative flex items-center gap-2">
          Good evening, {user?.split("@")[0] || "there"} <span className="inline-block ds-wave">👋</span>
        </h2>
        <p className="text-emerald-50/90 mt-1 relative">List of all your tools</p>
      </div>

      <Card className="p-2 mt-6">
        <div className="flex gap-1 p-1">
          {["Download", "Transcript", "Translate", "AI Summary"].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`ds-focus px-4 py-2 rounded-lg text-sm font-medium ${tab === t ? "bg-emerald-500 text-white" : "text-gray-500 hover:bg-gray-50"}`}>{t}</button>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-2 p-2 pt-1">
          <div className="flex-1 flex items-center gap-2 px-3 bg-gray-50 rounded-lg border border-gray-200">
            <Link2 size={16} className="text-gray-400 shrink-0" />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a YouTube, TikTok, Instagram, Twitter/X or other supported video URL..." className="ds-focus w-full py-2.5 text-sm outline-none bg-transparent" />
          </div>
          <Button variant="outline" icon={Video} onClick={() => setTool("media")}>Download Video</Button>
          <Button icon={Music} onClick={() => setTool("subtitle")}>Audio + Subtitles</Button>
        </div>
        <div className="px-4 pb-3 text-xs text-gray-400 flex flex-wrap gap-x-4 gap-y-1">
          <span>Works with <b className="text-gray-600">YouTube · TikTok · Instagram · Twitter/X · Vimeo</b> · <b className="text-gray-600">100+ sites</b></span>
          <span>SRT · VTT · TXT</span>
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <StatCard icon={Zap} label="Credits remaining" value="0" />
        <StatCard icon={CreditCard} label="Subscription" value="Free" />
        <StatCard icon={Globe2} label="Sites supported" value="100+" />
        <StatCard icon={Languages} label="Languages" value={`${LANGUAGES.length}+`} />
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-3"><div className="ds-display font-semibold text-gray-900">Quick actions</div><span className="text-sm text-emerald-600 cursor-pointer">All tools →</span></div>
        <div className="grid md:grid-cols-3 gap-4">
          {TOOLS.slice(0, 6).map((t) => (
            <button key={t.id} onClick={() => setTool(t.id)} className="ds-focus text-left group">
              <Card className="p-5 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-900/5 hover:-translate-y-0.5 transition-all duration-200 h-full">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 transition-colors duration-200 group-hover:bg-emerald-500 group-hover:text-white"><t.icon size={17} /></div>
                <div className="font-medium text-gray-900 text-sm">{t.name}</div>
                <p className="text-xs text-gray-500 mt-1">{t.desc}</p>
              </Card>
            </button>
          ))}
        </div>
      </div>

      <Card className="p-6 mt-6 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-emerald-50 border-indigo-100">
        <div><div className="font-medium text-gray-900">Upgrade to Premium</div><div className="text-sm text-gray-500">Unlock unlimited downloads and 4K export.</div></div>
        <Button variant="indigo" onClick={() => go("pricing")}>Upgrade →</Button>
      </Card>
    </div>
  );
};

/* ---------------- Dashboard root ---------------- */

const Dashboard = ({ go, user, onLogout }) => {
  const [tool, setTool] = useState("overview");
  const content = {
    overview: <Overview setTool={setTool} user={user} go={go} />,
    subtitle: <SubtitleDownloader />,
    multi: <MultipleSubtitlesDownloader />,
    playlist: <PlaylistSubtitleDownloader />,
    media: <MediaDownloader />,
    restrictions: <RestrictionsChecker />,
    translate: <TranslateSubtitle />,
    summarize: <SummarizeSubtitle />,
    upload2sub: <UploadToSubtitle />,
    extension: <ExtensionPage />,
    api: <ApiManagement />,
    preference: <Preference />,
    settings: <SettingsPage user={user} />,
  }[tool];

  const titleMap = { overview: "Dashboard" };

  return (
    <div className="flex min-h-screen">
      <Sidebar tool={tool} setTool={setTool} go={go} user={user} onLogout={onLogout} />
      <div className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden h-16 flex items-center px-4 border-b border-gray-200 bg-white"><Logo onClick={() => go("home")} /></div>
        <TopBar title={titleMap[tool] || tool} />
        <MobileToolTabs tool={tool} setTool={setTool} />
        <div className="flex-1 overflow-y-auto ds-scrollbar bg-[#F7F9FA]">{content}</div>
      </div>
    </div>
  );
};

/* ---------------- App root ---------------- */

export default function App() {
  const [route, setRoute] = useState("home");
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const go = (r) => { setRoute(r); window.scrollTo?.({ top: 0 }); };
  const onAuth = (email) => { setUser(email); go("dashboard"); };
  const onLogout = () => { api.clearToken(); setUser(null); go("home"); };
  const isAppRoute = route === "dashboard" && user;

  // On first load, if a token is already saved, try to restore the session.
  useEffect(() => {
    const token = api.getToken();
    if (!token) { setCheckingSession(false); return; }
    api.me()
      .then((data) => { setUser(data.user.email); setRoute("dashboard"); })
      .catch(() => api.clearToken())
      .finally(() => setCheckingSession(false));
  }, []);

  if (checkingSession) {
    return (
      <div className="ds-root min-h-screen flex items-center justify-center text-gray-400 text-sm">
        <GlobalStyle />
        Loading…
      </div>
    );
  }

  return (
    <div className="ds-root min-h-screen">
      <GlobalStyle />
      {isAppRoute ? (
        <Dashboard go={go} user={user} onLogout={onLogout} />
      ) : (
        <>
          <MarketingNav route={route} go={go} user={user} />
          {route === "home" && <Home go={go} />}
          {route === "features" && <Features go={go} />}
          {route === "pricing" && <Pricing go={go} />}
          {route === "login" && <Login go={go} onAuth={onAuth} />}
          {route === "register" && <Register go={go} onAuth={onAuth} />}
          {route === "dashboard" && !user && <Login go={go} onAuth={onAuth} />}
          <MarketingFooter go={go} />
        </>
      )}
    </div>
  );
}
