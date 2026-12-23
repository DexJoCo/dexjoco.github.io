import { rankResults, resultsFor } from "./scripts/core/ranking.js";
import { modelMark, pinStyle, ridgePath } from "./scripts/components/ascent.js";

// Render the default leaderboard view without shipping trial data to the homepage.
export const eleventyComputed = {
  leaderboard(data) {
    const suite = data["preview-results"];
    const rows = rankResults(resultsFor(suite, "sync"), "overall", false);
    return {
      tasks: suite.tasks.length,
      path: ridgePath(),
      pins: rows.map(row => ({
        rank: row.rank, mark: modelMark(row.name), style: pinStyle(row, rows.length)
      }))
    };
  }
};
