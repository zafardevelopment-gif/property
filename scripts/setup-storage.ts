import { config } from "dotenv";
config({ path: ".env.local" });
import { createAdminClient } from "../lib/supabase/admin";

async function main() {
  const supabase = createAdminClient();

  for (const bucket of ["property-images", "site-assets"]) {
    const { error } = await supabase.storage.createBucket(bucket, {
      public: true,
      fileSizeLimit: "5MB",
    });
    if (error && !error.message.includes("already exists")) {
      throw error;
    }
    console.log(`Bucket ready: ${bucket}`);
  }
}

main().then(() => process.exit(0)).catch((err) => {
  console.error(err);
  process.exit(1);
});
