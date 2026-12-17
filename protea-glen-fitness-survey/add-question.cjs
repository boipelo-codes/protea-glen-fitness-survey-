const fs = require("fs");
const file = "src/App.jsx";
const original = fs.readFileSync(file, "utf8");
let code = original.replace(/\r\n/g, "\n");
const stop = (msg) => { console.log(msg + " Nothing changed."); process.exit(1); };
if (code.includes("heardFrom")) stop("The question is already there.");

function edit(pattern, make) {
  const next = code.replace(pattern, make);
  if (next === code) stop("Could not find " + pattern + ".");
  code = next;
}

edit(/contactInfo: "",\n/, (m) => m + '  heardFrom: "",\n');

edit(/if \(!form\.earlyBird\)/, (m) =>
  `if (!form.heardFrom) {
        return "Please tell us how you heard about this survey.";
      }
      ` + m);

edit(/label="23\.[\s\S]*?<\/QuestionBlock>/, (m) => m + `

            <QuestionBlock label="24. How did you hear about this survey?" required darkMode={darkMode}>
              <RadioGrid
                options={["WhatsApp", "QR code", "Word of mouth", "Other"]}
                value={form.heardFrom}
                onChange={(v) => updateField("heardFrom", v)}
                darkMode={darkMode}
              />
            </QuestionBlock>`);

edit(/23 Quick Questions/, () => "24 Quick Questions");

fs.writeFileSync("App.jsx.before-question.backup", original);
fs.writeFileSync(file, code);
console.log("App.jsx updated.");
