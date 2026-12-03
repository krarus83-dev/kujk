import { Schema, Model, models, model } from 'mongoose';

export interface IImage {
  data: Buffer;
  contentType: string;
  ownerEmail: string;
}

const ImageSchema = new Schema<IImage>(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    ownerEmail: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

const ImageModel: Model<IImage> = (models.Image as Model<IImage>) || model<IImage>('Image', ImageSchema);
export default ImageModel;
