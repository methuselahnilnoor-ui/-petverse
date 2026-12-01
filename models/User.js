import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    bio: {
      type: String,
      default: '',
      maxlength: 300,
    },
    phone: {
      type: String,
      default: '',
      maxlength: 30,
    },
    location: {
      type: String,
      default: '',
      maxlength: 100,
    },
    avatar: {
      type: String,
      default: '',
    },
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pet',
      },
    ],
  },
  {
    timestamps: true,
  }
);

/**
 * Compare a plaintext password against the stored bcrypt hash.
 */
userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

/**
 * Return a safe public representation without sensitive fields.
 */
userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    username: this.username,
    email: this.email,
    role: this.role,
    bio: this.bio,
    phone: this.phone,
    location: this.location,
    avatar: this.avatar,
    favorites: this.favorites,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
