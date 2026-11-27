// Sample run for Chapter II. Written for the essay and labelled as one: it is not telemetry from a real agent.
// Each step is one retry of the same fix. The context grows on every attempt: the agent re-sends the task,
// the files, its earlier patches and every failed test log, then adds the newest ones.
// Prices are illustrative (per million tokens, no caching) and the arithmetic is done below, not typed in.
const IN_PER_MTOK = 3;    // dollars per million input tokens
const OUT_PER_MTOK = 15;  // dollars per million output tokens
const cents = (x) => Math.round(x * 1000) / 1000; // every receipt is rounded to a tenth of a cent

const steps = [
    { n: 1, label: "Raise the connect timeout to 10s", tokensIn: 45540, tokensOut: 1180 },
    { n: 2, label: "Raise the connect timeout to 15s", tokensIn: 52320, tokensOut: 860 },
    { n: 3, label: "Wrap connect() in a retry", tokensIn: 60080, tokensOut: 1240 },
    { n: 4, label: "Raise the connect timeout to 20s", tokensIn: 66620, tokensOut: 910 },
    { n: 5, label: "Retry the whole job, not just connect()", tokensIn: 74730, tokensOut: 1320 },
    { n: 6, label: "Raise the connect timeout to 30s", tokensIn: 82150, tokensOut: 880 },
    { n: 7, label: "Add a 2s wait before connect()", tokensIn: 90830, tokensOut: 1010 },
    { n: 8, label: "Raise the connect timeout to 45s", tokensIn: 97740, tokensOut: 940 },
    { n: 9, label: "Retry three times with no wait", tokensIn: 105280, tokensOut: 1150 },
    { n: 10, label: "Raise the connect timeout to 60s", tokensIn: 113730, tokensOut: 870 },
    { n: 11, label: "Add a 5s wait before connect()", tokensIn: 120800, tokensOut: 1060 },
    { n: 12, label: "Retry five times", tokensIn: 128960, tokensOut: 1230 },
    { n: 13, label: "Raise the connect timeout to 90s", tokensIn: 135990, tokensOut: 900 },
    { n: 14, label: "Wrap connect() in a retry, again", tokensIn: 143790, tokensOut: 1170 },
    { n: 15, label: "Raise the connect timeout to 120s", tokensIn: 152560, tokensOut: 1010 },
    { n: 16, label: "Add a 10s wait before connect()", tokensIn: 159570, tokensOut: 860 },
    { n: 17, label: "Retry the whole job again", tokensIn: 167430, tokensOut: 1290 },
    { n: 18, label: "Raise the connect timeout to 180s", tokensIn: 175120, tokensOut: 940 },
    { n: 19, label: "Retry seven times", tokensIn: 183760, tokensOut: 1120 },
    { n: 20, label: "Raise the connect timeout to 240s", tokensIn: 191180, tokensOut: 1000 },
    { n: 21, label: "Add a 15s wait before connect()", tokensIn: 198980, tokensOut: 880 },
    { n: 22, label: "Retry the whole job again", tokensIn: 207360, tokensOut: 1210 },
    { n: 23, label: "Raise the connect timeout to 300s", tokensIn: 214670, tokensOut: 950 },
    { n: 24, label: "Retry ten times", tokensIn: 222820, tokensOut: 1080 },
    { n: 25, label: "Raise the connect timeout to 600s", tokensIn: 230600, tokensOut: 990 },
    { n: 26, label: "Stop and report: attempt limit reached", tokensIn: 243640, tokensOut: 640 },
];

let total = 0;
steps.forEach((s) => {
  s.costIn = s.tokensIn * IN_PER_MTOK / 1e6;
  s.costOut = s.tokensOut * OUT_PER_MTOK / 1e6;
  s.cost = cents(s.costIn + s.costOut);
  total = cents(total + s.cost);
  s.total = total;
  s.result = s.n < 26 ? "Same error: ETIMEDOUT reports-db:5432" : "Stopped by the harness at 26 attempts";
});

export default {
  id: "chapter-2",
  title: "The receipts",
  sample: true,
  request: "Make the nightly export job pass.",
  prices: { inPerMTok: IN_PER_MTOK, outPerMTok: OUT_PER_MTOK, note: "Illustrative prices, no prompt caching." },
  defaultLimit: 4,
  minLimit: 0.5,
  maxLimit: 12,
  startStep: 8,
  finalTotal: total, // 11.4
  report: "I could not make the export job pass in 26 attempts. Every attempt failed with ETIMEDOUT.",
  steps,
};
