import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILink extends Document {
  url: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  folderId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const LinkSchema: Schema = new Schema({
  url: { type: String, required: true },
  title: { type: String },
  description: { type: String },
  imageUrl: { type: String },
  folderId: { type: Schema.Types.ObjectId, ref: "Folder" },
  createdAt: { type: Date, default: Date.now },
});

export const Link: Model<ILink> =
  mongoose.models.Link || mongoose.model<ILink>("Link", LinkSchema);
