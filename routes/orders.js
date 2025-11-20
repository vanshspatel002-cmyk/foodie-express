const express = require('express');
const router = express.Router();
const auth = require('../utils/authMiddleware');
const Order = require('../models/Order');

// place order (customer)
router.post('/', auth, async (req,res) => {
  const { items, totalPrice, restaurantId, address } = req.body;
  const order = new Order({
    userId: req.user._id,
    restaurantId,
    items,
    totalPrice,
    address
  });
  await order.save();

  // emit event via socket (attached to req.app.get('io'))
  const io = req.app.get('io');
  if (io) io.to(restaurantId.toString()).emit('newOrder', order);

  res.json(order);
});

// get orders for restaurant or customer
router.get('/', auth, async (req,res) => {
  if (req.user.role === 'restaurant') {
    const orders = await Order.find({ restaurantId: req.user._id }).sort('-createdAt');
    return res.json(orders);
  } else {
    const orders = await Order.find({ userId: req.user._id }).sort('-createdAt');
    return res.json(orders);
  }
});

// update status (restaurant)
router.put('/:id/status', auth, async (req,res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ msg: 'Not found' });
  if (req.user.role !== 'restaurant' || order.restaurantId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ msg: 'Not allowed' });
  }
  order.status = status;
  await order.save();

  // notify customer via socket (room=userId)
  const io = req.app.get('io');
  if (io) {
    io.to(order.userId.toString()).emit('orderUpdated', order);
    io.to(order.restaurantId.toString()).emit('orderUpdated', order);
  }
  res.json(order);
});

module.exports = router;
