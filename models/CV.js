const mongoose = require("mongoose");

const cvSchema = new mongoose.Schema({
  _id: { type: String, default: "current" },
  data: { type: Buffer, required: true }
}, { timestamps: true });

module.exports = mongoose.model("CV", cvSchema);
