const dotenv = require("dotenv");
const app = require("./app.js");

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ DevWay server running on port ${PORT}`);
});
