const express = require("express");
const protect = require("../middlewares/auth.middleware");
const router = express.Router();
const { redirectToGitHub, githubCallback } = require("../controllers/auth.controller");

router.get("/github", redirectToGitHub);
router.get("/github/callback", githubCallback);

module.exports = router;
