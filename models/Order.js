const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
    name: String,
    price: Number,
    qty: Number
  }],
  totalPrice: Number,
  status: { type: String, enum: ['placed','preparing','out_for_delivery','delivered','cancelled'], default: 'placed' },
  address: String
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);
