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
} from "lucide-react";

const STORAGE_KEY = "protea_glen_fitness_survey_responses_v1";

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
  const [step, setStep] = useState(0); // 0 = intro, 1-5 = sections, 6 = submitted
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [responses, setResponses] = useState([]);
  const [showResultsModal, setShowResultsModal] = useState(false);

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

  const handleSubmit = () => {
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
    const updated = [newEntry, ...responses];
    setResponses(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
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

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans selection:bg-amber-500 selection:text-black">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-black/90 backdrop-blur-md border-b border-neutral-800">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500 text-black flex items-center justify-center">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-white leading-none">
                Protea Glen Fitness Club
              </h1>
              <p className="text-[11px] text-amber-400 font-medium mt-0.5">
                Community Market Research Survey
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowResultsModal(true)}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-700 hover:border-amber-500/70 text-neutral-200 transition cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
            <span>Results ({responses.length})</span>
          </button>
        </div>

        {/* Progress Bar */}
        {step > 0 && step < 6 && (
          <div className="w-full h-1 bg-neutral-900">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 sm:py-10">
        {/* Section Pills */}
        {step >= 1 && step <= 5 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-2 no-scrollbar">
            {SECTIONS.map((s) => {
              const active = step === s.id;
              const completed = step > s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    if (s.id < step) {
                      setError("");
                      setStep(s.id);
                    }
                  }}
                  disabled={s.id > step}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition border ${
                    active
                      ? "bg-amber-500 text-black border-amber-500"
                      : completed
                      ? "bg-neutral-900 text-amber-400 border-amber-500/40 hover:border-amber-400 cursor-pointer"
                      : "bg-neutral-900/50 text-neutral-500 border-neutral-800 cursor-not-allowed"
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
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-10 shadow-xl">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-4">
              Takes about 5 minutes
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
              Help shape a new fitness club in <span className="text-amber-400">Protea Glen</span>
            </h2>
            <p className="text-neutral-300 text-sm sm:text-base leading-relaxed mb-6">
              Thank you for taking part! We are researching whether a new fitness club would be useful to the Protea Glen community. Your answers are confidential and will only be used for research.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8 text-xs text-neutral-300">
              <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5">
                <p className="font-bold text-white mb-1">23 Quick Questions</p>
                <p className="text-neutral-400">Organized into 5 simple sections.</p>
              </div>
              <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5">
                <p className="font-bold text-white mb-1">Confidential</p>
                <p className="text-neutral-400">Contact details at the end are optional.</p>
              </div>
              <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5">
                <p className="font-bold text-white mb-1">Shape the Club</p>
                <p className="text-neutral-400">Influence hours, pricing & facilities.</p>
              </div>
            </div>
            <button
              onClick={() => setStep(1)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-8 py-3.5 rounded-xl transition cursor-pointer"
            >
              Start Survey
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Section 1: About You */}
        {step === 1 && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 sm:p-8 space-y-7">
            <div>
              <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">Section 1 of 5</p>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">About You</h2>
            </div>

            <QuestionBlock label="1. Do you live or work in Protea Glen or nearby?" required>
              <RadioGrid
                options={["Live here", "Work here", "Both", "Neither"]}
                value={form.liveWork}
                onChange={(v) => updateField("liveWork", v)}
              />
            </QuestionBlock>

            <QuestionBlock label="2. Which area do you live in?" required>
              <input
                type="text"
                value={form.area}
                onChange={(e) => updateField("area", e.target.value)}
                placeholder="e.g. Protea Glen Ext 11"
                className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition"
              />
              <div className="flex flex-wrap gap-2 mt-2.5">
                {AREAS.map((area) => (
                  <button
                    type="button"
                    key={area}
                    onClick={() => updateField("area", area)}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition cursor-pointer ${
                      form.area === area
                        ? "bg-amber-500/20 border-amber-500 text-amber-300"
                        : "bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-600"
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </QuestionBlock>

            <QuestionBlock label="3. Age group" required>
              <RadioGrid
                options={["Under 18", "18-24", "25-34", "35-44", "45-54", "55+"]}
                value={form.ageGroup}
                onChange={(v) => updateField("ageGroup", v)}
                cols="grid-cols-2 sm:grid-cols-3"
              />
            </QuestionBlock>

            <QuestionBlock label="4. Gender" required>
              <RadioGrid
                options={["Female", "Male", "Prefer not to say"]}
                value={form.gender}
                onChange={(v) => updateField("gender", v)}
                cols="grid-cols-1 sm:grid-cols-3"
              />
            </QuestionBlock>

            <QuestionBlock label="5. Employment status" required>
              <RadioGrid
                options={["Employed", "Self-employed", "Student", "Unemployed"]}
                value={form.employment}
                onChange={(v) => updateField("employment", v)}
              />
            </QuestionBlock>

            <QuestionBlock label="6. Monthly income range (optional)">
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
              />
            </QuestionBlock>
          </div>
        )}

        {/* Section 2: Current Fitness Habits */}
        {step === 2 && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 sm:p-8 space-y-7">
            <div>
              <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">Section 2 of 5</p>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">Your Current Fitness Habits</h2>
            </div>

            <QuestionBlock label="7. How often do you exercise?" required>
              <RadioGrid
                options={["4+ times a week", "2-3 times a week", "Once a week", "Rarely", "Never"]}
                value={form.exerciseFrequency}
                onChange={(v) => updateField("exerciseFrequency", v)}
              />
            </QuestionBlock>

            <QuestionBlock label="8. Where do you exercise now? (Select all that apply)" required>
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
              />
            </QuestionBlock>

            <QuestionBlock label="9. If you belong to a gym, where is it and how long does it take you to get there?">
              <input
                type="text"
                value={form.currentGymDetails}
                onChange={(e) => updateField("currentGymDetails", e.target.value)}
                placeholder="e.g. Maponya Mall, about 25 mins by taxi"
                className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition"
              />
            </QuestionBlock>

            <QuestionBlock label="10. How much do you pay per month for your current gym or fitness activity?">
              <input
                type="text"
                value={form.currentSpend}
                onChange={(e) => updateField("currentSpend", e.target.value)}
                placeholder="e.g. R350/month or R0"
                className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition"
              />
            </QuestionBlock>

            <QuestionBlock label="11. What do you like or dislike about your current option?">
              <textarea
                rows={3}
                value={form.currentLikesDislikes}
                onChange={(e) => updateField("currentLikesDislikes", e.target.value)}
                placeholder="Share what works well or what frustrates you..."
                className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition resize-none"
              />
            </QuestionBlock>
          </div>
        )}

        {/* Section 3: Interest in a Fitness Club */}
        {step === 3 && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 sm:p-8 space-y-7">
            <div>
              <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">Section 3 of 5</p>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">Interest in a Fitness Club</h2>
            </div>

            <QuestionBlock label="12. How interested would you be in a fitness club in Protea Glen?" required>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    type="button"
                    key={num}
                    onClick={() => updateField("interestLevel", num)}
                    className={`py-3.5 rounded-xl border text-center font-bold transition cursor-pointer ${
                      form.interestLevel === num
                        ? "bg-amber-500 border-amber-500 text-black"
                        : "bg-neutral-950 border-neutral-700 text-neutral-300 hover:border-amber-500/60"
                    }`}
                  >
                    <div className="text-lg">{num}</div>
                    <div className="text-[10px] font-medium mt-0.5 opacity-80">
                      {num === 1 ? "Not at all" : num === 5 ? "Very" : "\u00A0"}
                    </div>
                  </button>
                ))}
              </div>
            </QuestionBlock>

            <QuestionBlock label="13. What would you use it for? (Select all that apply)" required>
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
              />
            </QuestionBlock>

            <QuestionBlock label="14. When would you most likely train?" required>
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
              />
            </QuestionBlock>

            <QuestionBlock label="15. How much would you be willing to pay per month?" required>
              <RadioGrid
                options={["Under R200", "R200-R350", "R350-R500", "R500+"]}
                value={form.willingToPay}
                onChange={(v) => updateField("willingToPay", v)}
              />
            </QuestionBlock>

            <QuestionBlock label="16. Which payment option would you prefer?" required>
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
              />
            </QuestionBlock>
          </div>
        )}

        {/* Section 4: What Matters to You */}
        {step === 4 && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 sm:p-8 space-y-7">
            <div>
              <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">Section 4 of 5</p>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">What Matters to You</h2>
            </div>

            <QuestionBlock label="17. What would stop you from joining a gym? (Select all that apply)" required>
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
              />
            </QuestionBlock>

            <QuestionBlock label="18. Rank what matters most in a fitness club (1 = most important)" required>
              <p className="text-xs text-neutral-400 mb-3">
                Use the arrows to move items up or down until they are in your order of priority.
              </p>
              <div className="space-y-2">
                {form.priorities.map((item, idx) => (
                  <div
                    key={item}
                    className="flex items-center justify-between gap-3 bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          idx === 0
                            ? "bg-amber-500 text-black"
                            : "bg-neutral-800 text-neutral-300"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm text-neutral-100">{item}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => movePriority(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:border-amber-500 disabled:opacity-30 cursor-pointer"
                        aria-label={`Move ${item} up`}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePriority(idx, 1)}
                        disabled={idx === form.priorities.length - 1}
                        className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:border-amber-500 disabled:opacity-30 cursor-pointer"
                        aria-label={`Move ${item} down`}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </QuestionBlock>

            <QuestionBlock label="19. Would you use a club that opens early (before 6am) or late (after 9pm)?" required>
              <RadioGrid
                options={["Early", "Late", "Both", "Neither"]}
                value={form.extendedHours}
                onChange={(v) => updateField("extendedHours", v)}
              />
            </QuestionBlock>

            <QuestionBlock label="20. Would you want women-only sessions or a women-only area?" required>
              <RadioGrid
                options={["Yes", "No", "No preference"]}
                value={form.womenOnly}
                onChange={(v) => updateField("womenOnly", v)}
                cols="grid-cols-1 sm:grid-cols-3"
              />
            </QuestionBlock>
          </div>
        )}

        {/* Section 5: Wrap-Up */}
        {step === 5 && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 sm:p-8 space-y-7">
            <div>
              <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">Section 5 of 5</p>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">Wrap-Up</h2>
            </div>

            <QuestionBlock
              label="21. If a fitness club opened in Protea Glen, would you sign up for an early-bird membership?"
              required
            >
              <RadioGrid
                options={["Yes", "Maybe", "No"]}
                value={form.earlyBird}
                onChange={(v) => updateField("earlyBird", v)}
                cols="grid-cols-1 sm:grid-cols-3"
              />
            </QuestionBlock>

            <QuestionBlock label="22. Any suggestions for what the club should offer?">
              <textarea
                rows={4}
                value={form.suggestions}
                onChange={(e) => updateField("suggestions", e.target.value)}
                placeholder="Equipment, classes, childcare, supplements bar, community events..."
                className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition resize-none"
              />
            </QuestionBlock>

            <QuestionBlock label="23. Optional: leave your name and phone number or email if you'd like to be notified when the club opens.">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={form.contactName}
                  onChange={(e) => updateField("contactName", e.target.value)}
                  placeholder="Your name (optional)"
                  className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition"
                />
                <input
                  type="text"
                  value={form.contactInfo}
                  onChange={(e) => updateField("contactInfo", e.target.value)}
                  placeholder="Phone number or email (optional)"
                  className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition"
                />
              </div>
            </QuestionBlock>
          </div>
        )}

        {/* Validation Error */}
        {error && (
          <div className="mt-4 flex items-center gap-2 bg-red-500/10 border border-red-500/40 text-red-300 text-xs sm:text-sm px-4 py-3 rounded-xl">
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
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-neutral-900 border border-neutral-700 hover:border-neutral-500 text-sm font-semibold text-neutral-200 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-7 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold transition cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Submit Survey
              </button>
            )}
          </div>
        )}

        {/* Thank You Screen */}
        {step === 6 && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
              Thank you for your time!
            </h2>
            <p className="text-neutral-300 text-sm sm:text-base max-w-md mx-auto mb-8">
              Your response has been saved locally on this device. Your feedback helps shape the future of fitness in Protea Glen.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleExportCSV}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export Responses (CSV)
              </button>
              <button
                type="button"
                onClick={resetSurvey}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-neutral-950 border border-neutral-700 hover:border-neutral-500 text-neutral-200 text-sm font-semibold transition cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">
                Saved Responses ({responses.length})
              </h3>
              <button
                onClick={() => setShowResultsModal(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {responses.length === 0 ? (
              <p className="text-sm text-neutral-400 py-8 text-center">
                No responses submitted yet on this browser.
              </p>
            ) : (
              <>
                <div className="space-y-2.5 mb-5 max-h-72 overflow-y-auto pr-1">
                  {responses.map((r) => (
                    <div
                      key={r.id}
                      className="bg-neutral-950 border border-neutral-800 rounded-xl p-3 text-xs flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {r.area || "Unknown area"} • {r.ageGroup}
                        </p>
                        <p className="text-neutral-400 mt-0.5">
                          Interest: {r.interestLevel}/5 • Budget: {r.willingToPay} • Early-bird: {r.earlyBird}
                        </p>
                      </div>
                      <span className="text-neutral-500 text-[10px]">
                        {new Date(r.submittedAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleExportCSV}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold transition cursor-pointer"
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

function QuestionBlock({ label, required, children }) {
  return (
    <div className="space-y-2.5">
      <label className="block text-sm sm:text-base font-semibold text-white">
        {label} {required && <span className="text-amber-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function RadioGrid({ options, value, onChange, cols = "grid-cols-1 sm:grid-cols-2" }) {
  return (
    <div className={`grid ${cols} gap-2.5`}>
      {options.map((option) => {
        const selected = value === option;
        return (
          <button
            type="button"
            key={option}
            onClick={() => onChange(option)}
            className={`text-left px-4 py-3 rounded-xl border text-sm transition flex items-center gap-2.5 cursor-pointer ${
              selected
                ? "bg-amber-500/15 border-amber-500 text-white font-medium"
                : "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-600"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                selected ? "border-amber-500" : "border-neutral-600"
              }`}
            >
              {selected && <span className="w-2 h-2 rounded-full bg-amber-500" />}
            </span>
            <span>{option}</span>
          </button>
        );
      })}
    </div>
  );
}

function CheckboxGrid({ options, selected, onToggle }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {options.map((option) => {
        const isChecked = selected.includes(option);
        return (
          <button
            type="button"
            key={option}
            onClick={() => onToggle(option)}
            className={`text-left px-4 py-3 rounded-xl border text-sm transition flex items-center gap-2.5 cursor-pointer ${
              isChecked
                ? "bg-amber-500/15 border-amber-500 text-white font-medium"
                : "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-600"
            }`}
          >
            <span
              className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 text-[11px] font-bold ${
                isChecked
                  ? "bg-amber-500 border-amber-500 text-black"
                  : "border-neutral-600"
              }`}
            >
              {isChecked ? "✓" : ""}
            </span>
            <span>{option}</span>
          </button>
        );
      })}
    </div>
  );
}
