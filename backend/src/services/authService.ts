import bcrypt from 'bcryptjs'
import jwt, { type SignOptions } from 'jsonwebtoken'
import mongoose from 'mongoose'
import { config } from '../config/env.js'
import { ApiError } from '../utils/apiError.js'
import { Store } from '../models/Store.js'
import { User, type IUser, type UserRole } from '../models/User.js'
import { seedStoreDefaults } from './seedService.js'

export interface RegisterDTO {
  storeName: string
  name: string
  email: string
  password: string
}

export interface LoginDTO {
  email: string
  password: string
}

export interface CreateUserDTO {
  name: string
  email: string
  password: string
  role?: UserRole
}

export interface UpdateUserDTO {
  name?: string
  role?: UserRole
  isActive?: boolean
  password?: string
}

function generateToken(user: IUser): string {
  const options: SignOptions = {
    expiresIn: config.jwtExpiresIn as any,
  }
  return jwt.sign(
    {
      userId: user._id.toString(),
      storeId: user.storeId.toString(),
      role: user.role,
      email: user.email,
      name: user.name,
    },
    config.jwtSecret,
    options
  )
}

export const authService = {
  async register(dto: RegisterDTO) {
    const existingUser = await User.findOne({ email: dto.email.toLowerCase() })
    if (existingUser) {
      throw ApiError.conflict('An account with this email already exists.')
    }

    // 1. Create Store
    const store = await Store.create({ name: dto.storeName.trim() })

    // 2. Hash Password
    const passwordHash = await bcrypt.hash(dto.password, 10)

    // 3. Create Owner User
    const user = await User.create({
      storeId: store._id,
      name: dto.name.trim(),
      email: dto.email.toLowerCase().trim(),
      passwordHash,
      role: 'owner',
      isActive: true,
    })

    // 4. Seed default Categories & Payment Methods
    await seedStoreDefaults(store._id)

    // 5. Generate Auth Token
    const token = generateToken(user)

    return {
      user: user.toJSON(),
      store: store.toJSON(),
      token,
    }
  },

  async login(dto: LoginDTO) {
    const user = await User.findOne({ email: dto.email.toLowerCase().trim() })
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password.')
    }

    if (!user.isActive) {
      throw ApiError.forbidden('This account has been deactivated. Contact your store owner.')
    }

    const isValid = await bcrypt.compare(dto.password, user.passwordHash)
    if (!isValid) {
      throw ApiError.unauthorized('Invalid email or password.')
    }

    const store = await Store.findById(user.storeId)
    const token = generateToken(user)

    return {
      user: user.toJSON(),
      store: store ? store.toJSON() : null,
      token,
    }
  },

  async getMe(userId: string) {
    const user = await User.findById(userId)
    if (!user) throw ApiError.notFound('User not found.')
    const store = await Store.findById(user.storeId)
    return {
      user: user.toJSON(),
      store: store ? store.toJSON() : null,
    }
  },

  async listUsers(storeId: string) {
    const users = await User.find({ storeId: new mongoose.Types.ObjectId(storeId) }).sort({ createdAt: 1 })
    return users.map((u) => u.toJSON())
  },

  async createUser(storeId: string, dto: CreateUserDTO) {
    const existing = await User.findOne({ email: dto.email.toLowerCase().trim() })
    if (existing) {
      throw ApiError.conflict('An account with this email already exists.')
    }
    const passwordHash = await bcrypt.hash(dto.password, 10)
    const user = await User.create({
      storeId: new mongoose.Types.ObjectId(storeId),
      name: dto.name.trim(),
      email: dto.email.toLowerCase().trim(),
      passwordHash,
      role: dto.role || 'staff',
      isActive: true,
    })
    return user.toJSON()
  },

  async updateUser(storeId: string, userId: string, dto: UpdateUserDTO) {
    const user = await User.findOne({ _id: userId, storeId: new mongoose.Types.ObjectId(storeId) })
    if (!user) throw ApiError.notFound('User not found in your store.')

    if (dto.name) user.name = dto.name.trim()
    if (dto.role) user.role = dto.role
    if (typeof dto.isActive === 'boolean') user.isActive = dto.isActive
    if (dto.password) user.passwordHash = await bcrypt.hash(dto.password, 10)

    await user.save()
    return user.toJSON()
  },
}