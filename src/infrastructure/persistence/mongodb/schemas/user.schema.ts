import mongoose, { Schema, Document } from 'mongoose';

interface WatchHistoryDocument {
  contentId: string;
  watchedOn: Date;
  rating?: number;
}

interface UserDocument extends Omit<Document, '_id'> {
  _id: string;
  username: string;
  preferences: {
    favoriteGenres: string[];
    dislikedGenres: string[];
  };
  watchHistory: WatchHistoryDocument[];
}

const watchHistorySchema = new Schema({
  contentId: { type: String, required: true },
  watchedOn: { type: Date, required: true },
  rating: { type: Number, min: 1, max: 5 },
}, { _id: false });

const userSchema = new Schema({
  _id: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  preferences: {
    favoriteGenres: [{ type: String }],
    dislikedGenres: [{ type: String }],
  },
  watchHistory: [watchHistorySchema],
}, {
  timestamps: true,
  collection: 'users',
});

userSchema.index({ username: 1 }, { unique: true });

export const UserModel = mongoose.model<UserDocument>('User', userSchema);

