const express = require('express');
const router = express.Router();
const auth = require('../utils/authMiddleware');
const MenuItem = require('../models/MenuItem');

// GET /api/menu?restaurantId=...
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.restaurantId) filter.restaurantId = req.query.restaurantId;
  const items = await MenuItem.find(filter);
  res.json(items);
});

// POST /api/menu (restaurant adds item)
router.post('/', auth, async (req,res) => {
  // only restaurant role allowed
  if (req.user.role !== 'restaurant') return res.status(403).json({ msg: 'Not allowed' });
  const { name, description, price, category, imageUrl } = req.body;
  const item = new MenuItem({ restaurantId: req.user._id, name, description, price, category, imageUrl });
  await item.save();
  res.json(item);
});

// PUT /api/menu/:id
router.put('/:id', auth, async (req,res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) return res.status(404).json({ msg: 'Not found' });
  if (item.restaurantId.toString() !== req.user._id.toString()) return res.status(403).json({ msg: 'Not allowed' });
  Object.assign(item, req.body);
  await item.save();
  res.json(item);
});

// DELETE /api/menu/:id
router.delete('/:id', auth, async (req,res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) return res.status(404).json({ msg: 'Not found' });
  if (item.restaurantId.toString() !== req.user._id.toString()) return res.status(403).json({ msg: 'Not allowed' });
  await item.remove();
  res.json({ msg: 'Deleted' });
});

module.exports = router;
