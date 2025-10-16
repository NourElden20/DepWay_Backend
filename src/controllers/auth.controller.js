const axios = require("axios");
const dotenv = require("dotenv");
const prisma = require("../config/prisma");
const jwt = require("jsonwebtoken");

dotenv.config();

const CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const REDIRECT_URI = process.env.GITHUB_REDIRECT_URI;
const JWT_SECRET = process.env.JWT_SECRET; 

const redirectToGitHub = (req, res) => {
  const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&scope=repo,user`;
  res.redirect(githubAuthUrl);
};

const githubCallback = async (req, res) => {
  const code = req.query.code;

  try {
    // Exchange code for token
    const tokenResponse = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        code,
        redirect_uri: REDIRECT_URI,
      },
      { headers: { Accept: "application/json" } }
    );

    const access_token = tokenResponse.data.access_token;

    // Get user info
    const userResponse = await axios.get("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const ghUser = userResponse.data;

    // ✅ Save or update user in DB
    const user = await prisma.user.upsert({
      where: { githubId: ghUser.id.toString() },
      update: {
        username: ghUser.login,
        avatarUrl: ghUser.avatar_url,
        accessToken: access_token,
      },
      create: {
        githubId: ghUser.id.toString(),
        username: ghUser.login,
        avatarUrl: ghUser.avatar_url,
        accessToken: access_token,
      },
    });
 // ✅ Generate JWT instead of sending GitHub token
    const jwtToken = jwt.sign(
      { id: user.id, username: user.username, avatarUrl: user.avatarUrl , email: user.email},
      JWT_SECRET,
      { expiresIn: "7d" } // صلاحية 7 أيام
    );
    res.json({
      message: "GitHub OAuth Success 🚀",
      jwtToken,
    });
  } catch (error) {
    console.error("OAuth Error:", error.message);
    res.status(500).json({ error: "OAuth failed" });
  }
};

module.exports = {
  redirectToGitHub,
  githubCallback,
};
