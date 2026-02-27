import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env.local") });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI not found in .env.local");
  process.exit(1);
}

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: "user" },
});

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function createAdmin() {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.log("Usage: node scripts/create-admin.js <name> <email> <password>");
    process.exit(1);
  }

  const [name, email, password] = args;

  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log("User already exists. Updating role to admin...");
      existingUser.role = "admin";
      await existingUser.save();
      console.log("User promoted to admin successfully!");
    } else {
      const hashedPassword = await bcrypt.hash(password, 12);
      await User.create({
        name,
        email,
        password: hashedPassword,
        role: "admin",
      });
      console.log("Admin user created successfully!");
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

createAdmin();
