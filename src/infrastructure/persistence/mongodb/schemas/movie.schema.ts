import mongoose, { Schema, Document } from 'mongoose';

interface MovieDocument extends Omit<Document, '_id'> {
  _id: string;
  title: string;
  description: string;
  genres: string[];
  releaseDate: Date;
  director: string;
  actors: string[];
  thumbnailUrl?: string;
}

const movieSchema = new Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  genres: [{ type: String, required: true }],
  releaseDate: { type: Date, required: true },
  director: { type: String, required: true },
  actors: [{ type: String }],
  thumbnailUrl: { type: String },
}, {
  timestamps: true,
  collection: 'movies',
});

movieSchema.index({ title: 1 });
movieSchema.index({ genres: 1 });
movieSchema.index({ releaseDate: -1 });

export const MovieModel = mongoose.model<MovieDocument>('Movie', movieSchema);

