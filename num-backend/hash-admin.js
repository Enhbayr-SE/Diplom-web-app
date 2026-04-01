// hash-admin.js
const bcrypt = require("bcrypt");

(async () => {
  const password = "Admin1234";
  const hash = await bcrypt.hash(password, 10);
  console.log("HASH:", hash);
})();
