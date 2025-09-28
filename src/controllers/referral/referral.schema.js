import { model, Schema } from "mongoose";

const referralSchema = new Schema({
  code: { type: String },
  owner: { type: Schema.Types.ObjectId, ref: "User" },
  amount: { type: Number, default: 0 },
  users: [{
    amount: { type: Number, default: 5 },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    name: { type: String },
    status: { type: String, enum: [ "pending", "completed" ]}
  }]
}, { timestamps: true });

referralSchema.pre("save", function (next) {
  this.code = this.code.toUpperCase();
  next();
});

const referral = model("Referral", referralSchema);

export { referral as Referral }