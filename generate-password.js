
// generate-password.js
// Jalankan: node generate-password.js
// Pastikan dependency terpasang: npm install bcryptjs

const bcrypt = require("bcryptjs");

async function main() {
  const password = "User123!";
  const saltRounds = 12;

  const hash = await bcrypt.hash(password, saltRounds);

  console.log("\nPassword :", password);
  console.log("Bcrypt   :", hash);
  console.log("\nSalin hash di atas ke kolom kata_sandi_hash pada INSERT SQL.");
  console.log("Catatan: hash baru akan berbeda setiap kali script dijalankan,");
  console.log("meskipun password-nya sama. Semua hash tersebut tetap valid.\n");
}

main().catch((error) => {
  console.error("Gagal membuat hash:", error);
  process.exit(1);
});
