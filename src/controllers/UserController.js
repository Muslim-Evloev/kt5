import User from "../models/User.js";
import passwordService from "../services/passwordService.js";
import tokenService from "../services/tokenService.js";
import fileService from "../services/fileService.js";

class UserController {
  async register(req, res) {
    try {
      const { name, email, password, role } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({ message: "Все поля обязательны" });
      }

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ message: "Пользователь с такой почтой уже существует" });
      }

      const hash = await passwordService.hashPassword(password);

      const newUser = await User.create({
        name,
        email,
        password: hash,
        role: role === "admin" ? "admin" : "user",
      });

      const token = tokenService.generateToken(newUser._id);

      return res.status(201).json({
        token,
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          avatar: newUser.avatar,
          role: newUser.role,
        },
      });
    } catch (err) {
      return res.status(500).json({ message: "Ошибка при регистрации: " + err.message });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email и пароль обязательны" });
      }

      const user = await User.findOne({ email }).select("+password");

      if (!user) {
        return res.status(400).json({ message: "Неверные данные" });
      }

      const isPassword = await passwordService.comparePassword(password, user.password);

      if (!isPassword) {
        return res.status(400).json({ message: "Неверные данные" });
      }

      const token = tokenService.generateToken(user._id);

      return res.status(200).json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
        },
      });
    } catch (err) {
      return res.status(500).json({ message: "Ошибка при авторизации: " + err.message });
    }
  }

  async getProfile(req, res) {
    try {
      const user = await User.findById(req.user._id);

      if (!user) {
        return res.status(404).json({ message: "Пользователь не найден" });
      }

      return res.status(200).json(user);
    } catch (err) {
      return res.status(500).json({ message: "Ошибка при получении профиля: " + err.message });
    }
  }

  async updateProfile(req, res) {
    try {
      const userId = req.user._id;
      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({ message: "Пользователь не найден" });
      }

      const { name, email, password } = req.body;

      if (email && email !== user.email) {
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
          return res.status(400).json({ message: "Этот email уже используется" });
        }
      }

      let avatarPath = user.avatar;
      if (req.files && req.files.avatar) {
        if (user.avatar && fileService.deleteFile) {
          await fileService.deleteFile(user.avatar);
        }
        avatarPath = await fileService.saveFile(req.files.avatar);
      }

      const updateData = {
        name: name || user.name,
        email: email || user.email,
        avatar: avatarPath,
      };

      if (password) {
        updateData.password = await passwordService.hashPassword(password);
      }

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        updateData,
        { new: true, runValidators: true }
      );

      return res.status(200).json(updatedUser);
    } catch (err) {
      return res.status(400).json({ message: "Ошибка при обновлении профиля: " + err.message });
    }
  }
}

export default new UserController();
