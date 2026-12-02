import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false, // Don't return by default
    },
    goal: {
      type: String,
      default: 'Placement preparation',
    },
    dailyStudyHours: {
      type: Number,
      default: 3,
      min: 1,
      max: 16,
    },
    subjects: {
      type: [String],
      default: [],
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    studyStyle: {
      type: String,
      default: 'Mixed (Theory + Practice)',
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    streak: {
      type: Number,
      default: 1,
    },
    longestStreak: {
      type: Number,
      default: 1,
    },
    lastActiveDate: {
      type: Date,
      default: Date.now,
    },
    productivityScore: {
      type: Number,
      default: 0,
    },

  },
  {
    timestamps: true,
  }
);

// Method to remove password from JSON representation
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.passwordHash;
  return user;
};

export const User = mongoose.model('User', userSchema);
