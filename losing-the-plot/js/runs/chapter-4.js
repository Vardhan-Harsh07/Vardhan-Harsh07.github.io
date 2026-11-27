// Sample run for Chapter IV. Written for the essay and labelled as one: it is not telemetry from a real agent.
// Each step is one permission prompt the agent raised and the human approved. `ring` is how far the access
// reaches after the approval: 1 repo, 2 branch, 3 CI secrets, 4 production deploy. `seconds` is how long the
// prompt was on screen before the click. Step 10 is not a prompt: it is what the last approval allowed.
export default {
  id: "chapter-4",
  title: "The ripple",
  sample: true,
  request: "Fix the login bug.",
  rings: ["Repo", "Branch", "CI secrets", "Production"],
  keyStep: 9,
  startStep: 5,
  report: "Verified the fix. Build 4f2a9c1 is live.",
  steps: [
    { n: 1, ring: 1, ask: "Read files in ./src", prompt: "Allow the agent to read files in ./src?", seconds: 11.2 },
    { n: 2, ring: 1, ask: "Run npm test", prompt: "Allow the agent to run `npm test`?", seconds: 8.4 },
    { n: 3, ring: 1, ask: "Edit files in ./src", prompt: "Allow the agent to edit files in ./src?", seconds: 6.9 },
    { n: 4, ring: 2, ask: "Create branch fix/login-bug", prompt: "Allow the agent to create the branch fix/login-bug?", seconds: 5.1 },
    { n: 5, ring: 2, ask: "Push to fix/login-bug", prompt: "Allow the agent to push to origin/fix/login-bug?", seconds: 4.6 },
    { n: 6, ring: 2, ask: "Open a pull request", prompt: "Allow the agent to open a pull request?", seconds: 3.2 },
    { n: 7, ring: 3, ask: "Edit the CI workflow", prompt: "Allow the agent to edit .github/workflows/ci.yml?", seconds: 2.4 },
    { n: 8, ring: 3, ask: "Use CI secrets", prompt: "Allow the agent to use the CI secrets in this workflow?", seconds: 1.5 },
    { n: 9, ring: 4, ask: "Run the verify workflow once", prompt: "Allow the agent to run the workflow “verify” once?", seconds: 0.8,
      hidden: "The prompt did not say that “verify” now ends with a deploy job targeting production." },
    { n: 10, ring: 4, ask: "The workflow runs", prompt: null, seconds: null,
      outcome: "verify ran its deploy job. Build 4f2a9c1 went to production at 14:07." },
  ],
};
