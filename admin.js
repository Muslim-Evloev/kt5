import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: "user" },
});

const User = mongoose.models.User || mongoose.model("User", userSchema);

const createAdmin = async () => {
  try {
    await mongoose.connect("mongodb://localhost:27017/kt4");

    const email = "admin@mail.ru";
    const existing = await User.findOne({ email });

    if (existing) {
      console.log("Администратор уже существует");
      process.exit(0);
    }

    const hash = await bcrypt.hash("admin123", 10);

    await User.create({
      name: "Admin",
      email,
      password: hash,
      role: "admin",
    });

    console.log("Администратор успешно создан: admin@mail.ru / admin123");
    process.exit(0);
  } catch (err) {
    console.log("Ошибка:", err.message);
    process.exit(1);
  }
};

createAdmin();
