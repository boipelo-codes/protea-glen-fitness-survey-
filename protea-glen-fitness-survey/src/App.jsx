import React, { useState, useEffect } from "react";
import {
  ChevronRight,
  ChevronLeft,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Download,
  BarChart3,
  RotateCcw,
  Dumbbell,
  X,
  AlertCircle,
  Sun,
  Moon,
  Share2,
} from "lucide-react";

const STORAGE_KEY = "protea_glen_fitness_survey_responses_v1";
const THEME_KEY = "protea_glen_fitness_survey_theme_v1";

const AREAS = [
  "Protea Glen Ext 1",
  "Protea Glen Ext 2",
  "Protea Glen Ext 11",
  "Protea Glen Ext 12",
  "Protea North",
  "Lenasia",
  "Naledi",
];

const INITIAL_PRIORITIES = [
  "Affordable price",
  "Close to home",
  "Quality equipment",
  "Cleanliness",
  "Safety and security",
  "Friendly, qualified trainers",
  "Convenient hours",
  "Parking/transport access",
];

const SECTIONS = [
  { id: 1, title: "About You" },
  { id: 2, title: "Fitness Habits" },
  { id: 3, title: "Club Interest" },
  { id: 4, title: "What Matters" },
  { id: 5, title: "Wrap-Up" },
];

const EMPTY_FORM = {
  liveWork: "",
  area: "",
  ageGroup: "",
  gender: "",
  employment: "",
  income: "",
  exerciseFrequency: "",
  exerciseLocations: [],
  currentGymDetails: "",
  currentSpend: "",
  currentLikesDislikes: "",
  interestLevel: null,
  usageReasons: [],
  trainingTime: "",
  willingToPay: "",
  paymentOption: "",
  barriers: [],
  priorities: [...INITIAL_PRIORITIES],
  extendedHours: "",
  womenOnly: "",
  earlyBird: "",
  suggestions: "",
  contactName: "",
  contactInfo: "",
};

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [responses, setResponses] = useState([]);
  const [showResultsModal, setShowResultsModal] = useState(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark") setDarkMode(true);
      if (savedTheme === "light") setDarkMode(false);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setResponses(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const toggleMulti = (field, option, exclusiveOption = null) => {
    setForm((prev) => {
      const current = prev[field];
      if (exclusiveOption && option === exclusiveOption) {
        return {
          ...prev,
          [field]: current.includes(option) ? [] : [option],
        };
      }
      const withoutExclusive = exclusiveOption
        ? current.filter((item) => item !== exclusiveOption)
        : current;
      const exists = withoutExclusive.includes(option);
      return {
        ...prev,
        [field]: exists
          ? withoutExclusive.filter((item) => item !== option)
          : [...withoutExclusive, option],
      };
    });
    if (error) setError("");
  };

  const movePriority = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= form.priorities.length) return;
    const updated = [...form.priorities];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    updateField("priorities", updated);
  };

  const validateStep = (currentStep) => {
    if (currentStep === 1) {
      if (!form.liveWork || !form.area.trim() || !form.ageGroup || !form.gender || !form.employment) {
        return "Please complete all required fields in Section 1 (Monthly income is optional).";
      }
    }
    if (currentStep === 2) {
      if (!form.exerciseFrequency || form.exerciseLocations.length === 0) {
        return "Please answer how often and where you exercise.";
      }
    }
    if (currentStep === 3) {
      if (
        !form.interestLevel ||
        form.usageReasons.length === 0 ||
        !form.trainingTime ||
        !form.willingToPay ||
        !form.paymentOption
      ) {
        return "Please answer all questions in Section 3 before continuing.";
      }
    }
    if (currentStep === 4) {
      if (form.barriers.length === 0 || !form.extendedHours || !form.womenOnly) {
        return "Please complete all required selections in Section 4.";
      }
    }
    if (currentStep === 5) {
      if (!form.earlyBird) {
        return "Please let us know if you would sign up for an early-bird membership.";
      }
    }
    return "";
  };

  const handleNext = () => {
    const validationError = validateStep(step);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setStep((s) => Math.min(s + 1, 5));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setError("");
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async () => {
    const validationError = validateStep(5);
    if (validationError) {
      setError(validationError);
      return;
    }

    const newEntry = {
      id: `PG-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      ...form,
    };

    const payload = {
      ...newEntry,
      exerciseLocations: form.exerciseLocations.join(", "),
      usageReasons: form.usageReasons.join(", "),
      barriers: form.barriers.join(", "),
      priorities: form.priorities.map((p, i) => `${i + 1}. ${p}`).join(", "),
      access_key: import.meta.env.VITE_WEB3FORMS_KEY,
      subject: "New Protea Glen fitness survey response",
    };

    setSending(true);
    setError("");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
    } catch (err) {
      console.error(err);
      setError("We couldn't send your response. Check your connection and try again.");
      setSending(false);
      return;
    }

    const updated = [newEntry, ...responses];
    setResponses(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
    setSending(false);
    setStep(6);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleExportCSV = () => {
    if (responses.length === 0) return;
    const headers = [
      "ID",
      "Submitted At",
      "Live/Work in Protea Glen",
      "Area",
      "Age Group",
      "Gender",
      "Employment Status",
      "Monthly Income",
      "Exercise Frequency",
      "Current Exercise Locations",
      "Current Gym & Travel Time",
      "Current Monthly Spend",
      "Likes/Dislikes Current Option",
      "Interest Level (1-5)",
      "Usage Reasons",
      "Preferred Training Time",
      "Willing to Pay",
      "Preferred Payment Option",
      "Barriers to Joining",
      "Priority Ranking (1-8)",
      "Early/Late Hours Preference",
      "Women-Only Preference",
      "Early-Bird Sign Up",
      "Suggestions",
      "Contact Name",
      "Contact Info",
    ];

    const escapeCSV = (val) => {
      const str = Array.isArray(val) ? val.join(" | ") : String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = responses.map((r) =>
      [
        r.id,
        r.submittedAt,
        r.liveWork,
        r.area,
        r.ageGroup,
        r.gender,
        r.employment,
        r.income,
        r.exerciseFrequency,
        r.exerciseLocations,
        r.currentGymDetails,
        r.currentSpend,
        r.currentLikesDislikes,
        r.interestLevel,
        r.usageReasons,
        r.trainingTime,
        r.willingToPay,
        r.paymentOption,
        r.barriers,
        r.priorities.map((p, i) => `${i + 1}. ${p}`).join(" | "),
        r.extendedHours,
        r.womenOnly,
        r.earlyBird,
        r.suggestions,
        r.contactName,
        r.contactInfo,
      ]
        .map(escapeCSV)
        .join(",")
    );

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `protea-glen-fitness-survey-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const resetSurvey = () => {
    setForm({ ...EMPTY_FORM, priorities: [...INITIAL_PRIORITIES] });
    setError("");
    setStep(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const progressPercent = step === 0 ? 0 : step === 6 ? 100 : (step / 5) * 100;

  const headingColor = darkMode ? "#ffffff" : "#0a0a0a";

  const pageBg = darkMode
    ? "bg-neutral-950 text-white selection:bg-amber-400 selection:text-black"
    : "bg-neutral-50 text-neutral-950 selection:bg-amber-400 selection:text-black";

  const headerBg = darkMode
    ? "bg-black/95 border-neutral-800"
    : "bg-white/95 border-neutral-200";

  const cardBg = darkMode
    ? "bg-neutral-900 border-neutral-800"
    : "bg-white border-neutral-200 shadow-sm";

  const subCardBg = darkMode
    ? "bg-neutral-950 border-neutral-800"
    : "bg-neutral-50 border-neutral-200";

  const inputStyle = darkMode
    ? "bg-neutral-950 border-neutral-700 focus:border-amber-400 text-white placeholder-neutral-500"
    : "bg-white border-neutral-300 focus:border-neutral-950 text-neutral-950 placeholder-neutral-400";

  const headingText = darkMode ? "text-white" : "text-neutral-950";
  const bodyText = darkMode ? "text-neutral-200" : "text-neutral-800";
  const mutedText = darkMode ? "text-neutral-400" : "text-neutral-600";
  const accentLabel = darkMode ? "text-amber-400" : "text-amber-700";

  return (
    <div className={`min-h-screen font-sans transition-colors duration-200 ${pageBg}`}>
      {/* Sticky Header */}
      <header className={`sticky top-0 z-30 backdrop-blur-md border-b ${headerBg}`}>
        <div className="max-w-3xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-neutral-950 text-amber-400 border border-amber-400/50 flex items-center justify-center shrink-0">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1
                style={{ color: headingColor }}
                className={`text-sm sm:text-base font-extrabold tracking-tight leading-none truncate ${headingText}`}
              >
                Protea Glen Fitness Club
              </h1>
              <p className={`text-[11px] font-semibold mt-0.5 truncate ${accentLabel}`}>
                Community Market Research Survey
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-full border transition cursor-pointer ${
                darkMode
                  ? "bg-neutral-900 border-neutral-700 hover:border-amber-400 text-amber-300"
                  : "bg-neutral-100 border-neutral-300 hover:border-neutral-900 text-neutral-900"
              }`}
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{darkMode ? "Light" : "Dark"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowResultsModal(true)}
              className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-full border transition cursor-pointer ${
                darkMode
                  ? "bg-neutral-900 border-neutral-700 hover:border-amber-400 text-neutral-200"
                  : "bg-neutral-950 border-neutral-950 hover:bg-neutral-800 text-white"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
              <span>Results ({responses.length})</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        {step > 0 && step < 6 && (
          <div className={`w-full h-1 ${darkMode ? "bg-neutral-900" : "bg-neutral-200"}`}>
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </header>

      <main className="max-w-3xl mx-auto px-3 sm:px-6 py-5 sm:py-10">
        {/* Section Pills */}
        {step >= 1 && step <= 5 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-2">
            {SECTIONS.map((s) => {
              const active = step === s.id;
              const completed = step > s.id;
              return (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => {
                    if (s.id < step) {
                      setError("");
                      setStep(s.id);
                    }
                  }}
                  disabled={s.id > step}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition border ${
                    active
                      ? "bg-neutral-950 text-amber-400 border-neutral-950 ring-2 ring-amber-400/60"
                      : completed
                      ? darkMode
                        ? "bg-neutral-900 text-amber-400 border-amber-500/40 hover:border-amber-400 cursor-pointer"
                        : "bg-amber-50 text-amber-900 border-amber-300 hover:border-amber-500 cursor-pointer"
                      : darkMode
                      ? "bg-neutral-900/50 text-neutral-500 border-neutral-800 cursor-not-allowed"
                      : "bg-white text-neutral-400 border-neutral-200 cursor-not-allowed"
                  }`}
                >
                  {s.id}. {s.title}
                </button>
              );
            })}
          </div>
        )}

        {/* Intro Screen */}
        {step === 0 && (
          <div className={`border rounded-2xl p-5 sm:p-10 ${cardBg}`}>
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border ${
                darkMode
                  ? "bg-amber-400/15 border-amber-400/40 text-amber-300"
                  : "bg-amber-100 border-amber-300 text-amber-900"
              }`}
            >
              Takes about 5 minutes
            </span>
            <h2
              style={{ color: headingColor }}
              className={`text-2xl sm:text-4xl font-extrabold tracking-tight mb-4 ${headingText}`}
            >
              Help shape a new fitness club in{" "}
              <span
                style={{ color: headingColor }}
                className="underline decoration-amber-400 decoration-4 underline-offset-4"
              >
                Protea Glen
              </span>
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed mb-6 ${bodyText}`}>
              Thank you for taking part! We are researching whether a new fitness club would be useful to the Protea Glen community. Your answers are confidential and will only be used for research.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8 text-xs">
              <div className={`border rounded-xl p-3.5 ${subCardBg}`}>
                <p style={{ color: headingColor }} className={`font-bold mb-1 ${headingText}`}>
                  23 Quick Questions
                </p>
                <p className={mutedText}>Organized into 5 simple sections.</p>
              </div>
              <div className={`border rounded-xl p-3.5 ${subCardBg}`}>
                <p style={{ color: headingColor }} className={`font-bold mb-1 ${headingText}`}>
                  Confidential
                </p>
                <p className={mutedText}>Contact details at the end are optional.</p>
              </div>
              <div className={`border rounded-xl p-3.5 ${subCardBg}`}>
                <p style={{ color: headingColor }} className={`font-bold mb-1 ${headingText}`}>
                  Shape the Club
                </p>
                <p className={mutedText}>Influence hours, pricing &amp; facilities.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-neutral-950 hover:bg-neutral-800 text-amber-400 border border-amber-400/50 font-bold px-8 py-3.5 rounded-xl transition cursor-pointer shadow-sm"
            >
              Start Survey
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Section 1: About You */}
        {step === 1 && (
          <div className={`border rounded-2xl p-4 sm:p-8 space-y-7 ${cardBg}`}>
            <div>
              <p className={`text-xs font-bold uppercase tracking-wider ${accentLabel}`}>
                Section 1 of 5
              </p>
              <h2 style={{ color: headingColor }} className={`text-xl sm:text-2xl font-extrabold mt-1 ${headingText}`}>
                About You
              </h2>
            </div>

            <QuestionBlock label="1. Do you live or work in Protea Glen or nearby?" required darkMode={darkMode}>
              <RadioGrid
                options={["Live here", "Work here", "Both", "Neither"]}
                value={form.liveWork}
                onChange={(v) => updateField("liveWork", v)}
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="2. Which area do you live in?" required darkMode={darkMode}>
              <input
                type="text"
                value={form.area}
                onChange={(e) => updateField("area", e.target.value)}
                placeholder="e.g. Protea Glen Ext 11"
                className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition ${inputStyle}`}
              />
              <div className="flex flex-wrap gap-2 mt-2.5">
                {AREAS.map((area) => (
                  <button
                    type="button"
                    key={area}
                    onClick={() => updateField("area", area)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      form.area === area
                        ? "bg-amber-400 border-amber-500 text-neutral-950 font-semibold"
                        : darkMode
                        ? "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-600"
                        : "bg-neutral-50 border-neutral-200 text-neutral-700 hover:border-neutral-400"
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </QuestionBlock>

            <QuestionBlock label="3. Age group" required darkMode={darkMode}>
              <RadioGrid
                options={["Under 18", "18-24", "25-34", "35-44", "45-54", "55+"]}
                value={form.ageGroup}
                onChange={(v) => updateField("ageGroup", v)}
                cols="grid-cols-2 sm:grid-cols-3"
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="4. Gender" required darkMode={darkMode}>
              <RadioGrid
                options={["Female", "Male", "Prefer not to say"]}
                value={form.gender}
                onChange={(v) => updateField("gender", v)}
                cols="grid-cols-1 sm:grid-cols-3"
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="5. Employment status" required darkMode={darkMode}>
              <RadioGrid
                options={["Employed", "Self-employed", "Student", "Unemployed"]}
                value={form.employment}
                onChange={(v) => updateField("employment", v)}
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="6. Monthly income range (optional)" darkMode={darkMode}>
              <RadioGrid
                options={[
                  "Under R3,000",
                  "R3,000-R6,000",
                  "R6,000-R10,000",
                  "R10,000-R20,000",
                  "R20,000+",
                  "Prefer not to say",
                ]}
                value={form.income}
                onChange={(v) => updateField("income", v)}
                darkMode={darkMode}
              />
            </QuestionBlock>
          </div>
        )}

        {/* Section 2: Current Fitness Habits */}
        {step === 2 && (
          <div className={`border rounded-2xl p-4 sm:p-8 space-y-7 ${cardBg}`}>
            <div>
              <p className={`text-xs font-bold uppercase tracking-wider ${accentLabel}`}>
                Section 2 of 5
              </p>
              <h2 style={{ color: headingColor }} className={`text-xl sm:text-2xl font-extrabold mt-1 ${headingText}`}>
                Your Current Fitness Habits
              </h2>
            </div>

            <QuestionBlock label="7. How often do you exercise?" required darkMode={darkMode}>
              <RadioGrid
                options={["4+ times a week", "2-3 times a week", "Once a week", "Rarely", "Never"]}
                value={form.exerciseFrequency}
                onChange={(v) => updateField("exerciseFrequency", v)}
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="8. Where do you exercise now? (Select all that apply)" required darkMode={darkMode}>
              <CheckboxGrid
                options={[
                  "A gym or fitness club",
                  "At home",
                  "Outdoors/park/street",
                  "Sports club or team",
                  "Church or community group",
                  "I don't exercise",
                ]}
                selected={form.exerciseLocations}
                onToggle={(opt) => toggleMulti("exerciseLocations", opt, "I don't exercise")}
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="9. If you belong to a gym, where is it and how long does it take you to get there?" darkMode={darkMode}>
              <input
                type="text"
                value={form.currentGymDetails}
                onChange={(e) => updateField("currentGymDetails", e.target.value)}
                placeholder="e.g. Maponya Mall, about 25 mins by taxi"
                className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition ${inputStyle}`}
              />
            </QuestionBlock>

            <QuestionBlock label="10. How much do you pay per month for your current gym or fitness activity?" darkMode={darkMode}>
              <input
                type="text"
                value={form.currentSpend}
                onChange={(e) => updateField("currentSpend", e.target.value)}
                placeholder="e.g. R350/month or R0"
                className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition ${inputStyle}`}
              />
            </QuestionBlock>

            <QuestionBlock label="11. What do you like or dislike about your current option?" darkMode={darkMode}>
              <textarea
                rows={3}
                value={form.currentLikesDislikes}
                onChange={(e) => updateField("currentLikesDislikes", e.target.value)}
                placeholder="Share what works well or what frustrates you..."
                className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition resize-none ${inputStyle}`}
              />
            </QuestionBlock>
          </div>
        )}

        {/* Section 3: Interest in a Fitness Club */}
        {step === 3 && (
          <div className={`border rounded-2xl p-4 sm:p-8 space-y-7 ${cardBg}`}>
            <div>
              <p className={`text-xs font-bold uppercase tracking-wider ${accentLabel}`}>
                Section 3 of 5
              </p>
              <h2 style={{ color: headingColor }} className={`text-xl sm:text-2xl font-extrabold mt-1 ${headingText}`}>
                Interest in a Fitness Club
              </h2>
            </div>

            <QuestionBlock label="12. How interested would you be in a fitness club in Protea Glen?" required darkMode={darkMode}>
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
                {[1, 2, 3, 4, 5].map((num) => {
                  const active = form.interestLevel === num;
                  return (
                    <button
                      type="button"
                      key={num}
                      onClick={() => updateField("interestLevel", num)}
                      className={`py-3 sm:py-3.5 rounded-xl border text-center font-bold transition cursor-pointer ${
                        active
                          ? "bg-neutral-950 border-neutral-950 text-amber-400 ring-2 ring-amber-400"
                          : darkMode
                          ? "bg-neutral-950 border-neutral-700 text-neutral-300 hover:border-amber-400/60"
                          : "bg-neutral-50 border-neutral-200 text-neutral-900 hover:border-neutral-400"
                      }`}
                    >
                      <div className="text-base sm:text-lg">{num}</div>
                      <div className="text-[10px] font-medium mt-0.5 opacity-80 truncate px-1">
                        {num === 1 ? "Not at all" : num === 5 ? "Very" : "\u00A0"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </QuestionBlock>

            <QuestionBlock label="13. What would you use it for? (Select all that apply)" required darkMode={darkMode}>
              <CheckboxGrid
                options={[
                  "Weights/strength training",
                  "Cardio machines",
                  "Group classes (aerobics, Zumba, spinning)",
                  "Boxing/martial arts",
                  "Weight loss programme",
                  "Personal training",
                  "Meeting people / social",
                  "Kids' or youth programmes",
                ]}
                selected={form.usageReasons}
                onToggle={(opt) => toggleMulti("usageReasons", opt)}
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="14. When would you most likely train?" required darkMode={darkMode}>
              <RadioGrid
                options={[
                  "Early morning (4-7am)",
                  "Daytime",
                  "After work (5-8pm)",
                  "Late evening",
                  "Weekends",
                ]}
                value={form.trainingTime}
                onChange={(v) => updateField("trainingTime", v)}
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="15. How much would you be willing to pay per month?" required darkMode={darkMode}>
              <RadioGrid
                options={["Under R200", "R200-R350", "R350-R500", "R500+"]}
                value={form.willingToPay}
                onChange={(v) => updateField("willingToPay", v)}
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="16. Which payment option would you prefer?" required darkMode={darkMode}>
              <RadioGrid
                options={[
                  "Monthly membership",
                  "Pay per visit / day pass",
                  "Student rate",
                  "Couples or family rate",
                  "Corporate or group rate",
                ]}
                value={form.paymentOption}
                onChange={(v) => updateField("paymentOption", v)}
                darkMode={darkMode}
              />
            </QuestionBlock>
          </div>
        )}

        {/* Section 4: What Matters to You */}
        {step === 4 && (
          <div className={`border rounded-2xl p-4 sm:p-8 space-y-7 ${cardBg}`}>
            <div>
              <p className={`text-xs font-bold uppercase tracking-wider ${accentLabel}`}>
                Section 4 of 5
              </p>
              <h2 style={{ color: headingColor }} className={`text-xl sm:text-2xl font-extrabold mt-1 ${headingText}`}>
                What Matters to You
              </h2>
            </div>

            <QuestionBlock label="17. What would stop you from joining a gym? (Select all that apply)" required darkMode={darkMode}>
              <CheckboxGrid
                options={[
                  "Cost",
                  "Distance / transport",
                  "Safety",
                  "Not enough time",
                  "Feeling judged or uncomfortable",
                  "Not interested in exercise",
                  "Contracts/joining fees",
                ]}
                selected={form.barriers}
                onToggle={(opt) => toggleMulti("barriers", opt)}
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="18. Rank what matters most in a fitness club (1 = most important)" required darkMode={darkMode}>
              <p className={`text-xs mb-3 ${mutedText}`}>
                Use the arrows to move items up or down until they are in your order of priority.
              </p>
              <div className="space-y-2">
                {form.priorities.map((item, idx) => (
                  <div
                    key={item}
                    className={`flex items-center justify-between gap-2 sm:gap-3 border rounded-xl px-3 sm:px-3.5 py-2.5 ${subCardBg}`}
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          idx === 0
                            ? "bg-amber-400 text-neutral-950"
                            : darkMode
                            ? "bg-neutral-800 text-neutral-200"
                            : "bg-neutral-200 text-neutral-900"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className={`text-xs sm:text-sm font-medium truncate ${bodyText}`}>
                        {item}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => movePriority(idx, -1)}
                        disabled={idx === 0}
                        className={`p-1.5 rounded-lg border disabled:opacity-30 cursor-pointer ${
                          darkMode
                            ? "bg-neutral-900 border-neutral-700 text-neutral-200 hover:border-amber-400"
                            : "bg-white border-neutral-300 text-neutral-800 hover:border-neutral-900"
                        }`}
                        aria-label={`Move ${item} up`}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePriority(idx, 1)}
                        disabled={idx === form.priorities.length - 1}
                        className={`p-1.5 rounded-lg border disabled:opacity-30 cursor-pointer ${
                          darkMode
                            ? "bg-neutral-900 border-neutral-700 text-neutral-200 hover:border-amber-400"
                            : "bg-white border-neutral-300 text-neutral-800 hover:border-neutral-900"
                        }`}
                        aria-label={`Move ${item} down`}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </QuestionBlock>

            <QuestionBlock label="19. Would you use a club that opens early (before 6am) or late (after 9pm)?" required darkMode={darkMode}>
              <RadioGrid
                options={["Early", "Late", "Both", "Neither"]}
                value={form.extendedHours}
                onChange={(v) => updateField("extendedHours", v)}
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="20. Would you want women-only sessions or a women-only area?" required darkMode={darkMode}>
              <RadioGrid
                options={["Yes", "No", "No preference"]}
                value={form.womenOnly}
                onChange={(v) => updateField("womenOnly", v)}
                cols="grid-cols-1 sm:grid-cols-3"
                darkMode={darkMode}
              />
            </QuestionBlock>
          </div>
        )}

        {/* Section 5: Wrap-Up */}
        {step === 5 && (
          <div className={`border rounded-2xl p-4 sm:p-8 space-y-7 ${cardBg}`}>
            <div>
              <p className={`text-xs font-bold uppercase tracking-wider ${accentLabel}`}>
                Section 5 of 5
              </p>
              <h2 style={{ color: headingColor }} className={`text-xl sm:text-2xl font-extrabold mt-1 ${headingText}`}>
                Wrap-Up
              </h2>
            </div>

            <QuestionBlock
              label="21. If a fitness club opened in Protea Glen, would you sign up for an early-bird membership?"
              required
              darkMode={darkMode}
            >
              <RadioGrid
                options={["Yes", "Maybe", "No"]}
                value={form.earlyBird}
                onChange={(v) => updateField("earlyBird", v)}
                cols="grid-cols-1 sm:grid-cols-3"
                darkMode={darkMode}
              />
            </QuestionBlock>

            <QuestionBlock label="22. Any suggestions for what the club should offer?" darkMode={darkMode}>
              <textarea
                rows={4}
                value={form.suggestions}
                onChange={(e) => updateField("suggestions", e.target.value)}
                placeholder="Equipment, classes, childcare, supplements bar, community events..."
                className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition resize-none ${inputStyle}`}
              />
            </QuestionBlock>

            <QuestionBlock
              label="23. Optional: leave your name and phone number or email if you'd like to be notified when the club opens."
              darkMode={darkMode}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={form.contactName}
                  onChange={(e) => updateField("contactName", e.target.value)}
                  placeholder="Your name (optional)"
                  className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition ${inputStyle}`}
                />
                <input
                  type="text"
                  value={form.contactInfo}
                  onChange={(e) => updateField("contactInfo", e.target.value)}
                  placeholder="Phone number or email (optional)"
                  className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition ${inputStyle}`}
                />
              </div>
            </QuestionBlock>
          </div>
        )}

        {/* Validation Error */}
        {error && (
          <div
            className={`mt-4 flex items-center gap-2 border text-xs sm:text-sm px-4 py-3 rounded-xl ${
              darkMode
                ? "bg-red-500/10 border-red-500/40 text-red-300"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Navigation Buttons */}
        {step >= 1 && step <= 5 && (
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              className={`inline-flex items-center gap-1.5 px-4 sm:px-5 py-3 rounded-xl border text-sm font-semibold transition cursor-pointer ${
                darkMode
                  ? "bg-neutral-900 border-neutral-700 hover:border-neutral-500 text-neutral-200"
                  : "bg-white border-neutral-300 hover:border-neutral-900 text-neutral-900"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-6 sm:px-7 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-amber-400 border border-amber-400/50 text-sm font-bold transition cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={sending}
                className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 border border-amber-500 text-sm font-extrabold transition cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                {sending ? "Sending..." : "Submit Survey"}
              </button>
            )}
          </div>
        )}

        {/* Thank You Screen */}
        {step === 6 && (
          <div className={`border rounded-2xl p-6 sm:p-10 text-center ${cardBg}`}>
            <div className={`w-16 h-16 rounded-full bg-amber-400/20 border border-amber-400 flex items-center justify-center mx-auto mb-5 ${darkMode ? "text-amber-400" : "text-amber-600"}`}>
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 style={{ color: headingColor }} className={`text-2xl sm:text-3xl font-extrabold mb-2 ${headingText}`}>
              Thank you for your time!
            </h2>
            <p className={`text-sm sm:text-base max-w-md mx-auto mb-8 ${mutedText}`}>
              Your response has been sent. Your feedback helps shape the future of fitness in Protea Glen.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  "Help shape a new fitness club in Protea Glen. Take this 5-minute survey: https://protea-glen-fitness-survey.vercel.app"
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-amber-400 text-sm font-bold transition"
              >
                <Share2 className="w-4 h-4" />
                Share on WhatsApp
              </a>
              <button
                type="button"
                onClick={resetSurvey}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border text-sm font-semibold transition cursor-pointer ${
                  darkMode
                    ? "bg-neutral-950 border-neutral-700 hover:border-neutral-500 text-neutral-200"
                    : "bg-white border-neutral-300 hover:border-neutral-900 text-neutral-900"
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                Submit Another Response
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Results Modal */}
      {showResultsModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div
            className={`border rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-5 sm:p-6 ${
              darkMode ? "bg-neutral-900 border-neutral-700" : "bg-white border-neutral-200"
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 style={{ color: headingColor }} className={`text-lg font-extrabold ${headingText}`}>
                Saved Responses ({responses.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowResultsModal(false)}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  darkMode ? "hover:bg-neutral-800 text-neutral-400" : "hover:bg-neutral-100 text-neutral-600"
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {responses.length === 0 ? (
              <p className={`text-sm py-8 text-center ${mutedText}`}>
                No responses submitted yet on this browser.
              </p>
            ) : (
              <>
                <div className="space-y-2.5 mb-5 max-h-72 overflow-y-auto pr-1">
                  {responses.map((r) => (
                    <div
                      key={r.id}
                      className={`border rounded-xl p-3 text-xs flex items-start sm:items-center justify-between gap-2 ${subCardBg}`}
                    >
                      <div>
                        <p style={{ color: headingColor }} className={`font-bold ${headingText}`}>
                          {r.area || "Unknown area"} • {r.ageGroup}
                        </p>
                        <p className={`mt-0.5 ${mutedText}`}>
                          Interest: {r.interestLevel}/5 • Budget: {r.willingToPay} • Early-bird: {r.earlyBird}
                        </p>
                      </div>
                      <span className={`text-[10px] shrink-0 ${mutedText}`}>
                        {new Date(r.submittedAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-amber-400 text-sm font-bold transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download All as CSV
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function QuestionBlock({ label, required, darkMode, children }) {
  return (
    <div className="space-y-2.5">
      <label
        style={{ color: darkMode ? "#ffffff" : "#0a0a0a" }}
        className={`block text-sm sm:text-base font-bold ${darkMode ? "text-white" : "text-neutral-950"}`}
      >
        {label} {required && <span className="text-amber-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function RadioGrid({ options, value, onChange, darkMode, cols = "grid-cols-1 sm:grid-cols-2" }) {
  return (
    <div className={`grid ${cols} gap-2.5`}>
      {options.map((option) => {
        const selected = value === option;
        return (
          <button
            type="button"
            key={option}
            onClick={() => onChange(option)}
            className={`text-left px-3.5 sm:px-4 py-3 rounded-xl border text-sm transition flex items-center gap-2.5 cursor-pointer ${
              selected
                ? darkMode
                  ? "bg-amber-400/15 border-amber-400 text-white font-semibold"
                  : "bg-amber-50 border-neutral-950 text-neutral-950 font-semibold"
                : darkMode
                ? "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-600"
                : "bg-neutral-50 border-neutral-200 text-neutral-800 hover:border-neutral-400"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                selected
                  ? "border-amber-500 bg-amber-400"
                  : darkMode
                  ? "border-neutral-600"
                  : "border-neutral-400"
              }`}
            >
              {selected && <span className="w-2 h-2 rounded-full bg-neutral-950" />}
            </span>
            <span className="leading-snug">{option}</span>
          </button>
        );
      })}
    </div>
  );
}

function CheckboxGrid({ options, selected, onToggle, darkMode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {options.map((option) => {
        const isChecked = selected.includes(option);
        return (
          <button
            type="button"
            key={option}
            onClick={() => onToggle(option)}
            className={`text-left px-3.5 sm:px-4 py-3 rounded-xl border text-sm transition flex items-center gap-2.5 cursor-pointer ${
              isChecked
                ? darkMode
                  ? "bg-amber-400/15 border-amber-400 text-white font-semibold"
                  : "bg-amber-50 border-neutral-950 text-neutral-950 font-semibold"
                : darkMode
                ? "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-600"
                : "bg-neutral-50 border-neutral-200 text-neutral-800 hover:border-neutral-400"
            }`}
          >
            <span
              className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 text-[11px] font-extrabold ${
                isChecked
                  ? "bg-amber-400 border-amber-500 text-neutral-950"
                  : darkMode
                  ? "border-neutral-600"
                  : "border-neutral-400"
              }`}
            >
              {isChecked ? "✓" : ""}
            </span>
            <span className="leading-snug">{option}</span>
          </button>
        );
      })}
    </div>
  );
}
