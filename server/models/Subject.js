import mongoose from 'mongoose';

const topicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  completed: {
    type: Boolean,
    default: false,
  },
  estimatedMinutes: {
    type: Number,
    default: 45,
  },
});

const subjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
    },
    color: {
      type: String,
      default: '#6366f1', // Indigo / violet default
    },
    icon: {
      type: String,
      default: 'Code',
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    studyHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    topics: [topicSchema],
    lastStudied: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Method to recalculate progress based on topics if available
subjectSchema.methods.recalculateProgress = function () {
  if (this.topics && this.topics.length > 0) {
    const completedCount = this.topics.filter((t) => t.completed).length;
    this.progress = Math.round((completedCount / this.topics.length) * 100);
  }
};

export const Subject = mongoose.model('Subject', subjectSchema);
