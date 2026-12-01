import mongoose from 'mongoose';

const sightingSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reporterUsername: {
      type: String,
      required: true,
      trim: true,
    },
    note: {
      type: String,
      required: [true, 'Sighting note is required'],
      trim: true,
      maxlength: 300,
    },
    location: {
      type: String,
      default: 'T. Dasarahalli, Bengaluru',
      trim: true,
      maxlength: 140,
    },
    lat: {
      type: Number,
      required: true,
    },
    lng: {
      type: Number,
      required: true,
    },
    sightedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const lostFoundReportSchema = new mongoose.Schema(
  {
    reportType: {
      type: String,
      enum: ['Lost', 'Found'],
      required: [true, 'Report type (Lost or Found) is required'],
    },
    petName: {
      type: String,
      required: [true, 'Pet name or short title is required'],
      trim: true,
      maxlength: 80,
    },
    species: {
      type: String,
      enum: ['Dog', 'Cat', 'Rabbit', 'Bird', 'Other'],
      default: 'Dog',
    },
    breed: {
      type: String,
      default: 'Unknown',
      trim: true,
      maxlength: 80,
    },
    color: {
      type: String,
      default: '',
      trim: true,
      maxlength: 60,
    },
    location: {
      type: String,
      required: [true, 'Last seen / found location is required'],
      trim: true,
      maxlength: 140,
    },
    coordinates: {
      lat: { type: Number, default: 13.0439 },
      lng: { type: Number, default: 77.513 },
    },
    lastSeenDate: {
      type: Date,
      required: [true, 'Date is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 600,
    },
    contactName: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
      maxlength: 80,
    },
    contactPhone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
      maxlength: 30,
    },
    rewardOffered: {
      type: String,
      default: '',
      trim: true,
      maxlength: 80,
    },
    microchipNumber: {
      type: String,
      default: '',
      trim: true,
      maxlength: 60,
    },
    image: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Reunited'],
      default: 'Active',
    },
    sightings: [sightingSchema],
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reporterUsername: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

export const LostFoundReport = mongoose.model('LostFoundReport', lostFoundReportSchema);
