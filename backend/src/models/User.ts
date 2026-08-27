import mongoose, { Schema, Document, Types } from 'mongoose'

export type UserRole = 'owner' | 'manager' | 'staff'

export interface IUser extends Document {
  storeId: Types.ObjectId
  name: string
  email: string
  passwordHash: string
  role: UserRole
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const userSchema = new Schema<IUser>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['owner', 'manager', 'staff'], default: 'owner' },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_, ret: Record<string, any>) {
        ret.id = ret._id.toString()
        ret.storeId = ret.storeId?.toString()
        delete ret.passwordHash
        delete ret._id
        delete ret.__v
        return ret
      },
    },
  }
)

export const User = mongoose.model<IUser>('User', userSchema)