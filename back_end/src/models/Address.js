const mongoose = require("mongoose");

const AddressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  addrDsc: { type: String, required: true },
  ward: { type: String, required: true },
  district: { type: String, required: true },
  province: { type: String, required: true },
});

module.exports = mongoose.model("Address", AddressSchema);
