/* Kanbo — all board data. app.js renders from this and nothing else. */
window.KANBO_STATE = {
  workspace: { name: "Northwind Labs", initials: "N" },

  nav: [
    { id: "nav-inbox", label: "Inbox", icon: "inbox", count: 3 },
    { id: "nav-my-tasks", label: "My tasks", icon: "user" },
  ],

  projects: [
    { id: "project-1", name: "Mobile launch", icon: "hex", active: true },
    { id: "project-2", name: "Billing revamp", icon: "square" },
    { id: "project-3", name: "Design system", icon: "circle" },
  ],

  board: { title: "Mobile launch", breadcrumb: "Projects" },

  members: {
    mc: { name: "Maya Chen", initials: "MC", shade: 1 },
    jr: { name: "Jonah Reyes", initials: "JR", shade: 2 },
    pn: { name: "Priya Nair", initials: "PN", shade: 3 },
    so: { name: "Sam Okafor", initials: "SO", shade: 4 },
  },

  tags: ["Design", "Frontend", "Backend", "Research", "Docs", "Urgent"],

  filters: [
    { id: "filter-assignee", label: "Assignee", value: "All" },
    { id: "filter-tag", label: "Tag", value: "Any" },
    { id: "filter-due", label: "Due", value: "This week" },
  ],

  columns: [
    { id: "col-backlog", title: "Backlog", icon: "backlog", cardIds: ["card-1", "card-2", "card-3", "card-4"] },
    { id: "col-progress", title: "In progress", icon: "progress", cardIds: ["card-5", "card-6", "card-7", "card-8"] },
    { id: "col-review", title: "Review", icon: "review", cardIds: ["card-9", "card-10", "card-11"] },
    { id: "col-done", title: "Done", icon: "done", cardVariant: "muted", cardIds: ["card-12", "card-13", "card-14", "card-15", "card-16"] },
  ],

  cards: {
    "card-1": {
      title: "Audit onboarding empty states",
      tag: "Design", assignee: "mc", due: "2026-11-14",
      description: "Walk every first-run screen with an empty workspace and list the states that show nothing useful. Propose copy and an illustration slot for each.",
      checklist: [
        { text: "Capture every empty screen", done: true },
        { text: "Group by severity", done: false },
        { text: "Draft replacement copy", done: false },
        { text: "Review with content team", done: false },
      ],
      comments: [
        { author: "pn", time: "2d ago", text: "The invite screen is the worst offender. Start there?" },
        { author: "mc", time: "1d ago", text: "Agreed. I'll do invite and projects first." },
      ],
    },
    "card-2": {
      title: "Write API rate-limit docs",
      tag: "Docs", assignee: "so", due: "2026-11-18",
      description: "Document the new per-token limits, the retry headers, and what a 429 response body looks like. Include one worked example.",
      checklist: [
        { text: "List limits per plan", done: true },
        { text: "Document retry headers", done: true },
        { text: "Add worked example", done: false },
        { text: "Link from changelog", done: false },
      ],
      comments: [
        { author: "jr", time: "3d ago", text: "Can we show the curl output for a 429?" },
        { author: "so", time: "3d ago", text: "Yes, adding it to the example section." },
      ],
    },
    "card-3": {
      title: "Add keyboard shortcuts for board",
      tag: "Frontend", assignee: "jr", due: "2026-11-13",
      description: "Power users want to move cards without the mouse. Add J/K to move focus, Shift+arrow to move a card between columns, and ? to show the cheat sheet.",
      checklist: [
        { text: "Focus ring on cards", done: true },
        { text: "J/K focus navigation", done: true },
        { text: "Shift+arrow to move card", done: false },
        { text: "Cheat sheet overlay", done: false },
      ],
      comments: [
        { author: "mc", time: "4h ago", text: "Cheat sheet should match the drawer shortcut styling." },
        { author: "jr", time: "2h ago", text: "Noted. I'll reuse the kbd chip from settings." },
      ],
    },
    "card-4": {
      title: "Add keyboard shortcuts for drawer",
      tag: "Frontend", assignee: "jr", due: "2026-11-13",
      description: "Inside the detail drawer: E to edit title, C to focus the comment box, Esc to close. Must not conflict with board shortcuts.",
      checklist: [
        { text: "Map key bindings", done: true },
        { text: "Edit title on E", done: false },
        { text: "Focus comment on C", done: false },
        { text: "Conflict test with board keys", done: false },
      ],
      comments: [
        { author: "pn", time: "1d ago", text: "Esc should close the drawer before the modal, not both." },
        { author: "jr", time: "20h ago", text: "Good catch, I'll stack them." },
      ],
    },
    "card-5": {
      title: "Migrate auth to session tokens",
      tag: "Backend", assignee: "so", due: "2026-11-10",
      description: "Move from long-lived API keys to short-lived session tokens with refresh. Keep the old path behind a flag for one release.",
      checklist: [
        { text: "Token issue endpoint", done: true },
        { text: "Refresh flow", done: true },
        { text: "Feature flag old path", done: true },
        { text: "Load test", done: false },
      ],
      comments: [
        { author: "so", time: "6h ago", text: "Load test is scheduled for Monday." },
        { author: "mc", time: "5h ago", text: "Ping me if the login screen needs new error copy." },
      ],
    },
    "card-6": {
      title: "Redesign notification settings",
      tag: "Design", assignee: "mc", due: "2026-11-11",
      description: "Collapse the 14 toggles into three presets plus a custom section. Keep per-project overrides.",
      checklist: [
        { text: "Map existing toggles", done: true },
        { text: "Define presets", done: true },
        { text: "Hi-fi mock", done: false },
        { text: "Handoff notes", done: false },
      ],
      comments: [
        { author: "pn", time: "1d ago", text: "Presets look good. Is 'Focus' too close to 'Quiet'?" },
        { author: "mc", time: "1d ago", text: "Renaming Quiet to Essentials only." },
      ],
    },
    "card-7": {
      title: "Fix flicker on column scroll",
      tag: "Frontend", assignee: "pn", due: "2026-11-09",
      description: "Columns with more than eight cards flicker on fast scroll in Safari. Likely the sticky header repainting.",
      checklist: [
        { text: "Reproduce in Safari", done: true },
        { text: "Profile paint", done: true },
        { text: "Try will-change on header", done: false },
        { text: "Verify on iPad", done: false },
      ],
      comments: [
        { author: "jr", time: "8h ago", text: "Saw the same thing on the inbox list." },
        { author: "pn", time: "7h ago", text: "Probably the same fix. Will check both." },
      ],
    },
    "card-8": {
      title: "Fix flicker on card hover",
      tag: "Frontend", assignee: "pn", due: "2026-11-09",
      description: "Hovering quickly across cards causes a one-frame shadow flash. Probably the transition restarting from none.",
      checklist: [
        { text: "Reproduce in Chrome", done: true },
        { text: "Record a frame trace", done: false },
        { text: "Set base shadow explicitly", done: false },
        { text: "Verify across themes", done: false },
      ],
      comments: [
        { author: "mc", time: "3h ago", text: "Only happens with reduced transparency off, I think." },
        { author: "pn", time: "2h ago", text: "Checking that now." },
      ],
    },
    "card-9": {
      title: "Interview 5 power users",
      tag: "Research", assignee: "mc", due: "2026-11-08",
      description: "Talk to five teams with 50+ active cards about how they triage. Focus on what they do on Monday mornings.",
      checklist: [
        { text: "Recruit participants", done: true },
        { text: "Write discussion guide", done: true },
        { text: "Run sessions", done: true },
        { text: "Synthesis doc", done: false },
      ],
      comments: [
        { author: "so", time: "1d ago", text: "Two of them asked for swimlanes unprompted." },
        { author: "mc", time: "1d ago", text: "Logging it as a theme." },
      ],
    },
    "card-10": {
      title: "Update avatar upload flow",
      tag: "Frontend", assignee: "jr", due: "2026-11-08",
      description: "Replace the native file picker with drag-to-upload and show progress inline on the avatar.",
      checklist: [
        { text: "Drop zone", done: true },
        { text: "Inline progress ring", done: true },
        { text: "Error states", done: true },
        { text: "QA on slow network", done: false },
      ],
      comments: [
        { author: "pn", time: "5h ago", text: "Progress ring looks great." },
        { author: "jr", time: "4h ago", text: "Thanks. Waiting on QA." },
      ],
    },
    "card-11": {
      title: "Update avatar crop flow",
      tag: "Frontend", assignee: "jr", due: "2026-11-08",
      description: "After upload, let people drag and zoom to crop. Circle mask, 1:1 output at 512px.",
      checklist: [
        { text: "Crop canvas", done: true },
        { text: "Zoom slider", done: true },
        { text: "Circle mask preview", done: false },
        { text: "Export at 512px", done: false },
      ],
      comments: [
        { author: "mc", time: "5h ago", text: "Can the zoom slider snap at 1x?" },
        { author: "jr", time: "4h ago", text: "Adding a detent at 1x." },
      ],
    },
    "card-12": {
      title: "Set up error monitoring",
      tag: "Backend", assignee: "so", due: "2026-11-03",
      description: "Route client and server errors to one dashboard with release tagging.",
      checklist: [
        { text: "Client SDK", done: true },
        { text: "Server SDK", done: true },
        { text: "Release tags", done: true },
        { text: "Alert rules", done: true },
      ],
      comments: [
        { author: "so", time: "4d ago", text: "Alerts go to #eng-oncall." },
        { author: "pn", time: "4d ago", text: "Already caught two bugs." },
      ],
    },
    "card-13": {
      title: "Ship dark mode tokens",
      tag: "Design", assignee: "pn", due: "2026-11-02",
      description: "Publish the dark palette as tokens and swap all hard-coded greys in the app shell.",
      checklist: [
        { text: "Define palette", done: true },
        { text: "Contrast check", done: true },
        { text: "Swap shell greys", done: true },
        { text: "Publish package", done: true },
      ],
      comments: [
        { author: "mc", time: "5d ago", text: "Borders read much better now." },
        { author: "pn", time: "5d ago", text: "Shipped in 2.4." },
      ],
    },
    "card-14": {
      title: "Ship light mode tokens",
      tag: "Design", assignee: "pn", due: "2026-11-02",
      description: "Mirror of the dark palette work for light mode, plus the elevated surface tokens.",
      checklist: [
        { text: "Define palette", done: true },
        { text: "Contrast check", done: true },
        { text: "Elevated surfaces", done: true },
        { text: "Publish package", done: true },
      ],
      comments: [
        { author: "jr", time: "5d ago", text: "The card shadow is a lot softer, nice." },
        { author: "pn", time: "5d ago", text: "Shipped alongside dark." },
      ],
    },
    "card-15": {
      title: "Write changelog for v2.4",
      tag: "Docs", assignee: "mc", due: "2026-11-01",
      description: "Summarize the 2.4 release for customers: themes, faster board load, new export.",
      checklist: [
        { text: "Collect merged PRs", done: true },
        { text: "Draft", done: true },
        { text: "Screenshots", done: true },
        { text: "Publish", done: true },
      ],
      comments: [
        { author: "so", time: "6d ago", text: "Mention the export endpoint removal." },
        { author: "mc", time: "6d ago", text: "Added under breaking changes." },
      ],
    },
    "card-16": {
      title: "Remove legacy export endpoint",
      tag: "Backend", assignee: "so", due: "2026-10-30",
      description: "Delete /v1/export after the 30-day deprecation window.",
      checklist: [
        { text: "Confirm zero traffic", done: true },
        { text: "Remove route", done: true },
        { text: "Remove tests", done: true },
        { text: "Update docs", done: true },
      ],
      comments: [
        { author: "jr", time: "1w ago", text: "Traffic has been zero for 9 days." },
        { author: "so", time: "1w ago", text: "Removing it today." },
      ],
    },
  },

  copy: {
    toastMoved: "Task moved to {column}",
    toastReordered: "Task reordered in {column}",
    toastAdded: "Task added to {column}",
    newTaskColumn: "col-backlog",
    newTaskDue: "2026-11-20",
    newTaskDescription: "No description yet.",
    newTaskChecklist: ["Scope the work", "Build", "Review", "Ship"],
  },
};
