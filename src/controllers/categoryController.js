import Category from "../models/Category.js";

class CategoryController {
  async GetAll(req, res) {
    try {
      const categories = await Category.find();
      res.status(200).json(categories);
    } catch (err) {
      res.status(500).json({ message: "Ошибка при получении категорий: " + err.message });
    }
  }

  async GetOne(req, res) {
    try {
      const category = await Category.findById(req.params.id);
      if (!category) {
        return res.status(404).json({ message: "Категория не найдена" });
      }
      res.status(200).json(category);
    } catch (err) {
      res.status(400).json({ message: "Ошибка при получении категории: " + err.message });
    }
  }

  async Create(req, res) {
    try {
      const { name, slug } = req.body;
      const category = await Category.create({ name, slug });
      res.status(201).json(category);
    } catch (err) {
      res.status(400).json({ message: "Ошибка при создании категории: " + err.message });
    }
  }

  async Update(req, res) {
    try {
      const { name, slug } = req.body;
      const category = await Category.findByIdAndUpdate(
        req.params.id,
        { name, slug },
        { new: true, runValidators: true }
      );

      if (!category) {
        return res.status(404).json({ message: "Категория не найдена" });
      }

      res.status(200).json(category);
    } catch (err) {
      res.status(400).json({ message: "Ошибка при обновлении категории: " + err.message });
    }
  }

  async Delete(req, res) {
    try {
      const category = await Category.findByIdAndDelete(req.params.id);
      if (!category) {
        return res.status(404).json({ message: "Категория не найдена" });
      }
      res.status(200).json({ message: "Категория успешно удалена" });
    } catch (err) {
      res.status(500).json({ message: "Ошибка при удалении категории: " + err.message });
    }
  }
}

export default new CategoryController();
