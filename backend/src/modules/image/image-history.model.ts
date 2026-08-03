import mongoose from "mongoose";

const storedImageSchema = new mongoose.Schema(
  {
    bucket: {
      type: String,
      required: true,
      trim: true,
    },
    path: {
      type: String,
      required: true,
      trim: true,
    },
    mimetype: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const imageHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    operations: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    originalImage: {
      type: storedImageSchema,
      required: true,
    },
    outputImage: {
      type: storedImageSchema,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

imageHistorySchema.index({ userId: 1, createdAt: -1 });

export const ImageHistory = mongoose.model("ImageHistory", imageHistorySchema);
