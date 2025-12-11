import mongoose, { Schema, Document } from 'mongoose';

interface EpisodeDocument {
  episodeNumber: number;
  seasonNumber: number;
  releaseDate: Date;
  director: string;
  actors: string[];
}

interface TVShowDocument extends Omit<Document, '_id'> {
  _id: string;
  title: string;
  description: string;
  genres: string[];
  episodes: EpisodeDocument[];
  thumbnailUrl?: string;
}

const episodeSchema = new Schema({
  episodeNumber: { type: Number, required: true },
  seasonNumber: { type: Number, required: true },
  releaseDate: { type: Date, required: true },
  director: { type: String, required: true },
  actors: [{ type: String }],
}, { _id: false });

const tvShowSchema = new Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  genres: [{ type: String, required: true }],
  episodes: [episodeSchema],
  thumbnailUrl: { type: String },
}, {
  timestamps: true,
  collection: 'tvshows',
});

tvShowSchema.index({ title: 1 });
tvShowSchema.index({ genres: 1 });

export const TVShowModel = mongoose.model<TVShowDocument>('TVShow', tvShowSchema);

