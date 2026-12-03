import { Schema, Model, models, model } from 'mongoose';

export interface ICode {
  email: string;
  code: string;
  attempts: number;
  sentAt: Date;
  expiresAt: Date;
}

const CodeSchema = new Schema<ICode>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  code: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, default: Date.now },
  // MongoDB сам удалит документ после expiresAt (TTL-индекс)
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

const Code: Model<ICode> = (models.Code as Model<ICode>) || model<ICode>('Code', CodeSchema);
export default Code;
