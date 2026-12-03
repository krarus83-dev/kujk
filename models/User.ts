import mongoose, { Schema, Model, models, model } from 'mongoose';

export interface IUser {
  email: string;
  name: string;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const User: Model<IUser> = (models.User as Model<IUser>) || model<IUser>('User', UserSchema);
export default User;
