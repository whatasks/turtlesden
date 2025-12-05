const express = require('express');
const router = express.Router();
const { lists } = require('../store');

// Mark item as purchased
router.post('/:listId/items/:itemId/purchase', (req, res) => {
  const { listId, itemId } = req.params;
  const { purchaserName } = req.body;

  const list = lists[listId];
  if (!list) {
    return res.status(404).json({ error: 'List not found' });
  }

  const item = list.items.find(i => i.id === itemId);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }

  if (item.purchased) {
    return res.status(400).json({ error: 'Item already purchased' });
  }

  item.purchased = true;
  item.purchasedBy = purchaserName;
  item.purchasedAt = new Date().toISOString();

  res.json({ message: 'Item marked as purchased!', item });
});

// Unmark item as purchased
router.post('/:listId/items/:itemId/unpurchase', (req, res) => {
  const { listId, itemId } = req.params;
  const { purchaserName } = req.body;

  const list = lists[listId];
  if (!list) {
    return res.status(404).json({ error: 'List not found' });
  }

  const item = list.items.find(i => i.id === itemId);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }

  if (!item.purchased) {
    return res.status(400).json({ error: 'Item not purchased' });
  }

  // Only the person who marked it can unmark it
  if (item.purchasedBy !== purchaserName) {
    return res.status(403).json({ error: 'Only the purchaser can unmark this item' });
  }

  item.purchased = false;
  item.purchasedBy = null;
  item.purchasedAt = null;

  res.json({ message: 'Item unmarked!', item });
});

module.exports = router;
