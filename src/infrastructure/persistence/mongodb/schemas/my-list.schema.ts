import mongoose, { Schema, Document } from 'mongoose';

interface ListItemDocument {
  contentId: string;
  addedAt: Date;
}

interface MyListDocument extends Document {
  userId: string;
  items: ListItemDocument[];
}

const listItemSchema = new Schema({
  contentId: { type: String, required: true },
  addedAt: { type: Date, required: true, default: Date.now },
}, { _id: false });

const myListSchema = new Schema({
  userId: { type: String, required: true, unique: true },
  items: [listItemSchema],
}, {
  timestamps: true,
  collection: 'mylists',
});

myListSchema.index({ userId: 1 }, { unique: true });
myListSchema.index({ 'items.contentId': 1 });

export const MyListModel = mongoose.model<MyListDocument>('MyList', myListSchema);


