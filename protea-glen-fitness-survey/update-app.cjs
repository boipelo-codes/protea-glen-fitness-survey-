const fs = require("fs");
const file = "src/App.jsx";
const original = fs.readFileSync(file, "utf8");
let code = original.replace(/\r\n/g, "\n");
if (code.includes("api.web3forms.com")) {
  console.log("Web3Forms is already in App.jsx. Nothing changed.");
  process.exit(0);
}

function swap(find, replacement) {
  const next = code.replace(find, () => replacement);
  if (next === code) throw new Error("Could not find: " + find + " (nothing was saved)");
  code = next;
}

swap('const [error, setError] = useState("");',
  'const [error, setError] = useState("");\n  const [sending, setSending] = useState(false);');

const submit = `const handleSubmit = async () => {
    const validationError = validateStep(5);
    if (validationError) {
      setError(validationError);
      return;
    }

    const newEntry = {
      id: \`PG-\${Date.now()}\`,
      submittedAt: new Date().toISOString(),
      ...form,
    };

    const payload = {
      ...newEntry,
      exerciseLocations: form.exerciseLocations.join(", "),
      usageReasons: form.usageReasons.join(", "),
      barriers: form.barriers.join(", "),
      priorities: form.priorities.map((p, i) => \`\${i + 1}. \${p}\`).join(", "),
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

  `;
swap(/const handleSubmit = \(\) => \{[\s\S]*?(?=const handleExportCSV)/, submit);

swap("onClick={handleSubmit}\n", "onClick={handleSubmit}\n                disabled={sending}\n");
swap('border-amber-500 text-sm font-extrabold transition cursor-pointer"',
  'border-amber-500 text-sm font-extrabold transition cursor-pointer disabled:opacity-50"');
swap(/Submit Survey\n(\s*<\/button>)/.exec(code)?.[0] ?? "Submit Survey button text",
  '{sending ? "Sending..." : "Submit Survey"}\n' + (/Submit Survey\n(\s*<\/button>)/.exec(code)?.[1] ?? ""));
swap("Your response has been saved locally on this device.", "Your response has been sent.");

fs.writeFileSync("App.jsx.backup", original);
fs.writeFileSync(file, code);
console.log("App.jsx updated. Your old version is in App.jsx.backup");
