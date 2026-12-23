import Project from "../models/Project.js";
import fileService from "../services/fileService.js";

class ProjectController {
  async GetAll(req, res) {
    try {
      const { categoryId, city } = req.query;
      const filter = {};

      if (categoryId) filter.categoryId = categoryId;
      if (city) filter.city = { $regex: city, $options: "i" };

      const projects = await Project.find(filter)
        .populate("categoryId", "name slug")
        .populate("userId", "name email avatar");

      res.status(200).json(projects);
    } catch (err) {
      res.status(500).json({ message: "Ошибка при получении проектов: " + err.message });
    }
  }

  async GetOne(req, res) {
    try {
      const { id } = req.params;
      const project = await Project.findById(id)
        .populate("categoryId", "name slug")
        .populate("userId", "name email avatar");

      if (!project) {
        return res.status(404).json({ message: "Проект не найден" });
      }

      res.status(200).json(project);
    } catch (err) {
      res.status(400).json({ message: "Ошибка при получении проекта: " + err.message });
    }
  }

  async Create(req, res) {
    try {
      let filesPath = [];

      if (req.files && req.files.images) {
        const files = Array.isArray(req.files.images)
          ? req.files.images
          : [req.files.images];

        for (const file of files) {
          const checkFile = await fileService.saveFile(file);
          filesPath.push(checkFile);
        }
      }

      const { title, description, city, categoryId } = req.body;

      const project = await Project.create({
        title,
        description,
        city,
        categoryId,
        images: filesPath,
        userId: req.user._id,
      });

      res.status(201).json(project);
    } catch (err) {
      res.status(400).json({ message: "Ошибка при создании проекта: " + err.message });
    }
  }

  async Update(req, res) {
    try {
      const { id } = req.params;
      const project = await Project.findById(id);

      if (!project) {
        return res.status(404).json({ message: "Проект не найден" });
      }

      const isOwner = project.userId.toString() === req.user._id.toString();
      const isAdmin = req.user.role === "admin";

      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: "Нет прав для редактирования этого проекта" });
      }

      const { title, description, city, categoryId } = req.body;

      let updatedImages = project.images;
      if (req.files && req.files.images) {
        if (fileService.deleteFile && project.images.length > 0) {
          for (const oldFile of project.images) {
            await fileService.deleteFile(oldFile);
          }
        }

        updatedImages = [];
        const files = Array.isArray(req.files.images)
          ? req.files.images
          : [req.files.images];

        for (const file of files) {
          const checkFile = await fileService.saveFile(file);
          updatedImages.push(checkFile);
        }
      }

      const updatedProject = await Project.findByIdAndUpdate(
        id,
        {
          title: title || project.title,
          description: description || project.description,
          city: city || project.city,
          categoryId: categoryId || project.categoryId,
          images: updatedImages,
        },
        { new: true, runValidators: true }
      );

      res.status(200).json(updatedProject);
    } catch (err) {
      res.status(400).json({ message: "Ошибка при обновлении проекта: " + err.message });
    }
  }

  async Delete(req, res) {
    try {
      const { id } = req.params;
      const project = await Project.findById(id);

      if (!project) {
        return res.status(404).json({ message: "Проект не найден" });
      }

      const isOwner = project.userId.toString() === req.user._id.toString();
      const isAdmin = req.user.role === "admin";

      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: "Нет прав для удаления этого проекта" });
      }

      if (project.images && project.images.length > 0) {
        for (const fileName of project.images) {
          await fileService.deleteFile(fileName);
        }
      }

      await Project.findByIdAndDelete(id);
      res.status(200).json({ message: "Проект и его изображения успешно удалены" });
    } catch (err) {
      res.status(500).json({ message: "Ошибка при удалении проекта: " + err.message });
    }
  }
}

export default new ProjectController();
