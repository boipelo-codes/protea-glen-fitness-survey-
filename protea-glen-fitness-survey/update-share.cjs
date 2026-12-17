const fs = require("fs");
const file = "src/App.jsx";
const original = fs.readFileSync(file, "utf8");
let code = original.replace(/\r\n/g, "\n");
if (code.includes("wa.me/")) {
  console.log("The WhatsApp button is already there. Nothing changed.");
  process.exit(0);
}

const button = /<button\s+type="button"\s+onClick=\{handleExportCSV\}(?:(?!<\/button>)[\s\S])*?Export Responses \(CSV\)\s*<\/button>/;
const icons = /\n\s*Moon,\n\} from "lucide-react";/;
if (!button.test(code) || !icons.test(code)) {
  console.log("Could not find the export button or icon import. Nothing changed.");
  process.exit(1);
}

const link = `<a
                href={\`https://wa.me/?text=\${encodeURIComponent(
                  "Help shape a new fitness club in Protea Glen. Take this 5-minute survey: https://protea-glen-fitness-survey.vercel.app"
                )}\`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-amber-400 text-sm font-bold transition"
              >
                <Share2 className="w-4 h-4" />
                Share on WhatsApp
              </a>`;

code = code.replace(button, () => link);
code = code.replace(icons, () => '\n  Moon,\n  Share2,\n} from "lucide-react";');

fs.writeFileSync("App.jsx.backup", original);
fs.writeFileSync(file, code);
console.log("App.jsx updated.");
