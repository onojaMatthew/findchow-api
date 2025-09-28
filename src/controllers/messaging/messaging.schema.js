import { model, Schema } from "mongoose";

const topicSchema = new Schema({
  topic: { type: String },
  title: { type: String },
  icon: { type: String },
  image: { type: String },
}, { timestamps: true });

const messagingSchema = new Schema({
  topic: { type: String },
  title: { type: String },
  icon: { type: String },
  image: { type: String },
  body: { type: String },
  location: { type: String }, 
  expiryDate: { type: Date }, 
  promo_code: { type: String },
  receivers: [{ type: Schema.Types.ObjectId, ref: "User" }],
}, { timestamps: true });

export const Topic = model("Topic", topicSchema);
export const Message = model("Message", messagingSchema);