import { rankResults, resultsFor } from "./scripts/core/ranking.js";
import { modelMark, pinStyle } from "./scripts/components/ascent.js";

// Render the default leaderboard view without shipping trial data to the homepage.
export const eleventyComputed = {
  leaderboard(data) {
    const suite = data.submissions;
    const sync = resultsFor(suite, "sync");
    const rows = rankResults(sync.length ? sync : resultsFor(suite, "rt"), "overall", false);
    return {
      tasks: suite.tasks.length,
      url: !sync.length && rows.length ? "leaderboard.html?mode=rt" : "leaderboard.html",
      pins: rows.map(row => ({
        rank: row.rank, mark: modelMark(row), style: pinStyle(row, rows.length)
      }))
    };
  }
};
