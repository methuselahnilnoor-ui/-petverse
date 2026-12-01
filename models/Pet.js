import mongoose from 'mongoose';

const vaccinationRecordSchema = new mongoose.Schema(
  {
    vaccineName: {
      type: String,
      required: [true, 'Vaccine name is required'],
      trim: true,
      maxlength: 100,
    },
    administeredDate: {
      type: Date,
      required: [true, 'Administered date is required'],
    },
    nextDueDate: {
      type: Date,
      default: null,
    },
    vetClinic: {
      type: String,
      default: 'Local Veterinary Clinic',
      trim: true,
      maxlength: 120,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 250,
    },
  },
  { timestamps: true }
);

const medicalLogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Visit title is required'],
      trim: true,
      maxlength: 120,
    },
    visitType: {
      type: String,
      enum: ['Checkup', 'Treatment', 'Dental', 'Deworming', 'Surgery', 'Emergency'],
      default: 'Checkup',
    },
    visitDate: {
      type: Date,
      required: [true, 'Visit date is required'],
    },
    vetName: {
      type: String,
      default: '',
      trim: true,
      maxlength: 100,
    },
    vetClinic: {
      type: String,
      default: 'T. Dasarahalli Pet Clinic',
      trim: true,
      maxlength: 120,
    },
    diagnosis: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    prescription: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    nextFollowUpDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const weightEntrySchema = new mongoose.Schema(
  {
    weightKg: {
      type: Number,
      required: true,
      min: 0,
    },
    recordedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
  },
  { _id: true }
);

const petSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Pet name is required'],
      trim: true,
      maxlength: [60, 'Pet name cannot exceed 60 characters'],
    },
    breed: {
      type: String,
      required: [true, 'Pet breed is required'],
      trim: true,
      maxlength: [80, 'Breed cannot exceed 80 characters'],
    },
    category: {
      type: String,
      required: [true, 'Pet category is required'],
      enum: ['Dog', 'Cat', 'Rabbit', 'Bird', 'Other'],
    },
    age: {
      type: Number,
      required: [true, 'Pet age is required'],
      min: [0, 'Age cannot be negative'],
      max: [40, 'Age seems too high'],
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Unknown'],
      default: 'Unknown',
    },
    size: {
      type: String,
      enum: ['Small', 'Medium', 'Large'],
      default: 'Medium',
    },
    location: {
      type: String,
      default: 'T. Dasarahalli, Bengaluru',
      trim: true,
      maxlength: 100,
    },
    handle: {
      type: String,
      trim: true,
      maxlength: 60,
    },
    caption: {
      type: String,
      default: 'Looking for a loving forever home.',
      trim: true,
      maxlength: 500,
    },
    image: {
      type: String,
      required: [true, 'Pet image is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Available', 'Pending', 'Adopted'],
      default: 'Available',
    },
    vaccinated: {
      type: Boolean,
      default: true,
    },
    healthProfile: {
      spayedNeutered: { type: Boolean, default: true },
      microchipped: { type: Boolean, default: false },
      microchipId: { type: String, default: '', trim: true, maxlength: 60 },
      bloodType: { type: String, default: '', trim: true, maxlength: 40 },
      weightKg: { type: Number, default: null, min: 0 },
      lastCheckupDate: { type: Date, default: null },
      allergies: { type: String, default: 'None known', trim: true, maxlength: 200 },
      dietPlan: { type: String, default: '', trim: true, maxlength: 250 },
      medicalConditions: { type: String, default: 'None reported', trim: true, maxlength: 250 },
      insuranceStatus: { type: String, default: 'Shelter Covered', trim: true, maxlength: 80 },
      vetNotes: {
        type: String,
        default: 'Healthy and active during routine shelter checkup.',
        trim: true,
        maxlength: 400,
      },
    },
    vaccinations: [vaccinationRecordSchema],
    medicalLogs: [medicalLogSchema],
    weightHistory: [weightEntrySchema],
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    ownerUsername: {
      type: String,
      default: 'PetVerse Shelter',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Pet = mongoose.model('Pet', petSchema);
