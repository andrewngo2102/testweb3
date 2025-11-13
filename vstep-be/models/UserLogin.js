const mongoose = require("mongoose");

const UserLoginSchema = new mongoose.Schema(
  {
    card_id: { type: String, unique: true, required: true },
    signature: { type: String, required: true },

    tokens_login: { type: String, default: null, unique: true },
    user_id: {
      type: "string",
      unique: true,
      description: "ID người dùng sở hữu thẻ",
    },
    login_logs: [
      {
        timestamp: { type: Date, default: Date.now },
        action: { type: String, enum: ["login", "logout"], required: true },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("collection_user_login", UserLoginSchema);
