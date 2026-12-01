import mongoose from 'mongoose';

const timelineEventSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: 400,
    },
    updatedBy: {
      type: String,
      default: 'System',
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const adoptionApplicationSchema = new mongoose.Schema(
  {
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    petOwner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: 30,
    },
    city: {
      type: String,
      default: 'T. Dasarahalli, Bengaluru',
      trim: true,
      maxlength: 100,
    },
    housingType: {
      type: String,
      enum: ['Apartment', 'Independent House', 'Farm/Villa'],
      default: 'Apartment',
    },
    hasOtherPets: {
      type: Boolean,
      default: false,
    },
    experience: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    reason: {
      type: String,
      required: [true, 'Please tell us why you want to adopt this pet'],
      trim: true,
      maxlength: 600,
    },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Meet & Greet', 'Approved', 'Rejected', 'Withdrawn'],
      default: 'Pending',
    },
    meetAndGreetDate: {
      type: Date,
      default: null,
    },
    meetAndGreetLocation: {
      type: String,
      default: '',
      trim: true,
      maxlength: 140,
    },
    reviewerNote: {
      type: String,
      default: '',
      trim: true,
      maxlength: 400,
    },
    timeline: [timelineEventSchema],
  },
  { timestamps: true }
);

export const AdoptionApplication = mongoose.model(
  'AdoptionApplication',
  adoptionApplicationSchema
);
