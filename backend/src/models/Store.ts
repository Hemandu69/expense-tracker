import mongoose, { Schema, Document } from 'mongoose'

export interface IStore extends Document {
  name: string
  createdAt: Date
  updatedAt: Date
}

const storeSchema = new Schema<IStore>(
  {
    name: { type: String, required: true, trim: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_, ret: Record<string, any>) {
        ret.id = ret._id.toString()
        delete ret._id
        delete ret.__v
        return ret
      },
    },
  }
)

export const Store = mongoose.model<IStore>('Store', storeSchema)