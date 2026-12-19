import { initIntro } from "./sections/intro.js";
import { initFilm } from "./sections/film.js";
import { initTasks } from "./sections/tasks.js";
import { initTrajectory } from "./sections/trajectory.js";
import { initDatasets } from "./sections/datasets.js";
import { initContact } from "./sections/contact.js";
import { initGeneration } from "./sections/generation.js";
import { initDomains } from "./sections/domains.js";
import { initPlayer } from "./core/player.js";
import { initVideos } from "./core/playback.js";
import { initNavigation } from "./components/navigation.js";
import { initCarousels } from "./components/carousels.js";
import { initCitation } from "./components/citation.js";

// Initialize the viewers before applying the document-wide playback policy.
initIntro();
initFilm();
initTasks();
initTrajectory();
initDatasets();
initContact();
initGeneration();
initDomains();
initPlayer();
initVideos();
initNavigation();
initCarousels();
initCitation();
