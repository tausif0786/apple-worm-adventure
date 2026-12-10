import mongoose from "mongoose";

const walletTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["CREDIT", "DEBIT", "REVERSAL"],
    },
    amount: { type: Number, required: true, min: 0 },
    balanceBefore: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    referenceId: { type: String, default: "" },
    source: {
      type: String,
      required: true,
      enum: [
        "AD_REWARD",
        "LEVEL_REWARD",
        "BOOSTER_PURCHASE",
        "BONUS",
        "DAILY_REWARD",
      ],
    },
  },
  { timestamps: true },
);

const WalletTransaction = mongoose.model(
  "WalletTransaction",
  walletTransactionSchema,
);

export default WalletTransaction;
