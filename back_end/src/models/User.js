const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["client", "staff", "admin"],
      default: "client",
    },
    status: {
      type: String,
      enum: ["Active", "Warning", "Banned"],
      default: "Active",
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "expired"],
      default: "pending",
    },
    verificationExpires: {
      type: Date,
      default: function () {
        return new Date(Date.now() + 5 * 60 * 1000);
      },
    },
    cart: {
      items: {
        type: [
          {
            variationId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "Variation",
              required: true,
            },
            quantity: {
              type: Number,
              default: 1,
              min: 1,
            },
            amount: {
              type: Number,
              default: 0,
            },
          },
        ],
        default: [],
      },
      totalAmount: {
        type: Number,
        default: 0,
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
