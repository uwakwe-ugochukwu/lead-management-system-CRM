import mongoose from "mongoose";

const LEAD_STATUSES = ["New", "Contacted", "Converted", "Lost"];

const leadSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Lead full name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Lead email is required"],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    company: {
      type: String,
      trim: true,
      default: "",
    },
    source: {
      type: String,
      trim: true,
      default: "Website",
    },
    status: {
      type: String,
      enum: {
        values: LEAD_STATUSES,
        message: "Status must be one of: New, Contacted, Converted, Lost",
      },
      default: "New",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    lastFollowUpAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

leadSchema.index({ fullName: "text", email: "text", company: "text" });

const Lead = mongoose.model("Lead", leadSchema);
export { LEAD_STATUSES };
export default Lead;
