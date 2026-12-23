/**
 * Weekly MongoDB Backup Script
 *
 * Exports every collection to JSON files, compresses them as .tar.gz,
 * and prints the archive path. Run via:
 *   pnpm backup
 *
 * In GitHub Actions: MONGODB_URI comes from secrets.
 * Locally: reads from repo-root .env or apps/api/.env
 */
import { config } from "dotenv";
import { MongoClient, ObjectId } from "mongodb";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

async function main() {
  // Load env — try root .env first, then apps/api/.env fallback
  config();
  config({ path: "apps/api/.env" });

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ MONGODB_URI not set. Set it in .env or environment.");
    process.exit(1);
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const baseDir = path.resolve("backup");
  const outDir = path.join(baseDir, `vansh-${timestamp}`);
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`🔌 Connecting to MongoDB…`);
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();

  const collections = await db.listCollections().toArray();
  console.log(`📚 Found ${collections.length} collections`);

  let totalDocs = 0;
  let totalBytes = 0;

  for (const colInfo of collections) {
    const col = db.collection(colInfo.name);
    const docs = await col.find({}).toArray();
    totalDocs += docs.length;

    // Preserve ObjectId and Date types via $oid / $date markers
    const serialized = docs.map((doc) =>
      JSON.parse(
        JSON.stringify(doc, (_key, value) => {
          if (value instanceof ObjectId) return { $oid: value.toHexString() };
          if (value instanceof Date) return { $date: value.toISOString() };
          return value;
        }),
      ),
    );

    const filePath = path.join(outDir, `${colInfo.name}.json`);
    const json = JSON.stringify(serialized, null, 2);
    fs.writeFileSync(filePath, json);
    totalBytes += Buffer.byteLength(json);
    console.log(
      `  ✓ ${colInfo.name}: ${docs.length} docs, ${(Buffer.byteLength(json) / 1024).toFixed(1)} KB`,
    );
  }

  await client.close();

  // Create tar.gz archive
  const archivePath = `${outDir}.tar.gz`;
  console.log(`\n📦 Compressing archive…`);
  execSync(
    `tar -czf "${archivePath}" -C "${baseDir}" "${path.basename(outDir)}"`,
    { stdio: "inherit" },
  );

  // Remove uncompressed folder
  fs.rmSync(outDir, { recursive: true, force: true });

  const archiveSize = fs.statSync(archivePath).size;
  console.log(`\n✅ Backup complete`);
  console.log(`   Archive: ${archivePath}`);
  console.log(
    `   Size: ${(archiveSize / 1024).toFixed(1)} KB (${(archiveSize / 1024 / 1024).toFixed(2)} MB)`,
  );
  console.log(`   Total docs: ${totalDocs}`);
  console.log(`   Uncompressed: ${(totalBytes / 1024).toFixed(1)} KB`);
}

main().catch((err) => {
  console.error("❌ Backup failed:", err);
  process.exit(1);
});
