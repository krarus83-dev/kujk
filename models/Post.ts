import { Schema, Model, Types, models, model } from 'mongoose';

export interface IPost {
  title: string;
  description: string;
  imageId?: Types.ObjectId | null;
  authorEmail: string;
  authorName: string;
}

const PostSchema = new Schema<IPost>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 5000 },
    imageId: { type: Schema.Types.ObjectId, ref: 'Image', default: null },
    authorEmail: { type: String, required: true, index: true },
    authorName: { type: String, required: true },
  },
  { timestamps: true }
);

const Post: Model<IPost> = (models.Post as Model<IPost>) || model<IPost>('Post', PostSchema);
export default Post;
