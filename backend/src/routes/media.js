import { Router } from "express";
import { getSubtitles, downloadSubtitles } from "../controllers/mediaController.js";
import { mediaInfo, mediaDownload } from "../controllers/downloadController.js";

const router = Router();

// No login required to preview — matches "No sign-up needed to preview" on the site.
router.post("/subtitles", getSubtitles);
router.get("/subtitles/download", downloadSubtitles);

router.get("/info", mediaInfo);
router.get("/download", mediaDownload);

export default router;
