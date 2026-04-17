"use strict";

function formatCounts(summary) {
  return summary.total + " change(s) (" + summary.added + " added, " + summary.removed + " removed, " + summary.changed + " changed)";
}

function formatHost(resolved) {
  if (!resolved) return "no resolved URL";
  try {
    return new URL(resolved).hostname.toLowerCase();
  } catch (err) {
    return "unparseable resolved URL";
  }
}

function formatChange(change) {
  if (change.kind === "added") {
    return "  + " + change.path + "  " + change.name + "@" + change.after.version + "  [" + formatHost(change.after.resolved) + "]";
  }
  if (change.kind === "removed") {
    return "  - " + change.path + "  " + change.name + "@" + change.before.version;
  }
  let detail = change.name;
  if (change.fields.includes("version")) detail += " " + change.before.version + " -> " + change.after.version;
  return "  ~ " + change.path + "  " + detail + "  [" + change.versionChange + "; fields=" + change.fields.join(",") + "]";
}

function renderText(report) {
  const lines = ["Lockfile diff: " + formatCounts(report.summary)];
  if (!report.changes.length) lines.push("No dependency changes.");
  for (const change of report.changes) lines.push(formatChange(change));
  if (report.violations.length) {
    lines.push("Policy violations (" + report.violations.length + "):");
    for (const violation of report.violations) lines.push("  - [" + violation.code + "] " + violation.message);
  }
  lines.push("Gate: " + (report.failed ? "FAIL" : "PASS"));
  return lines.join("\n");
}

function renderJson(report) {
  return JSON.stringify(report, null, 2);
}

module.exports = { renderText, renderJson, formatCounts };
