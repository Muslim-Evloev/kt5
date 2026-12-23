import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Название проекта не может быть пустым"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Описание проекта не может быть пустым"],
      trim: true,
    },
    images: [
      {
        type: String,
      },
    ],
    city: {
      type: String,
      required: [true, "Город не может быть пустым"],
      trim: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Категория обязательна"],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Project", projectSchema);
