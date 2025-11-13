const mongoose = require("mongoose");

const systemRevenueSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true },
    total_amount: { type: Number, required: true, min: 0 },
    system_share_gross: { type: Number, required: true, min: 0 },
    admin_share_gross: { type: Number, required: true, min: 0 },
    tax_system: { type: Number, required: true, min: 0 },
    tax_admin: { type: Number, required: true, min: 0 },
    system_share_net: { type: Number, required: true, min: 0 },
    admin_share_net: { type: Number, required: true, min: 0 },
  },
  { collection: "collection_system_revenue" }
);

module.exports = mongoose.model("SystemRevenue", systemRevenueSchema);
