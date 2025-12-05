const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { lists } = require('../store');

// Create a new list
router.post('/create', (req, res) => {
  const { ownerName } = req.body;
  const listId = uuidv4();
  const accessCode = Math.random().toString(36).substring(2, 10).toUpperCase();

  lists[listId] = {
    id: listId,
    ownerName,
    accessCode,
    items: [],
    createdAt: new Date().toISOString()
  };

  res.json({
    listId,
    accessCode,
    message: 'List created successfully! Share the access code with your friends and family.'
  });
});

// Get list by ID (for owner - excludes purchased items)
router.get('/:listId/owner/:accessCode', (req, res) => {
  const { listId, accessCode } = req.params;
  const list = lists[listId];

  if (!list) {
    return res.status(404).json({ error: 'List not found' });
  }

  if (list.accessCode !== accessCode) {
    return res.status(403).json({ error: 'Invalid access code' });
  }

  // Filter out purchased items for the owner
  const visibleItems = list.items.filter(item => !item.purchased);

  res.json({
    ...list,
    items: visibleItems,
    isOwner: true
  });
});

// Get list by ID (for shoppers - shows all items with purchase status)
router.get('/:listId/shopper', (req, res) => {
  const { listId } = req.params;
  const list = lists[listId];

  if (!list) {
    return res.status(404).json({ error: 'List not found' });
  }

  res.json({
    ...list,
    isOwner: false
  });
});

// Add item to list
router.post('/:listId/items', (req, res) => {
  const { listId } = req.params;
  const { name, description, url, priority, accessCode } = req.body;

  const list = lists[listId];
  if (!list) {
    return res.status(404).json({ error: 'List not found' });
  }

  if (list.accessCode !== accessCode) {
    return res.status(403).json({ error: 'Invalid access code' });
  }

  const item = {
    id: uuidv4(),
    name,
    description,
    url,
    priority: priority || 'medium',
    purchased: false,
    purchasedBy: null,
    addedAt: new Date().toISOString()
  };

  list.items.push(item);
  res.json({ item, message: 'Item added successfully!' });
});

// Remove item from list
router.delete('/:listId/items/:itemId', (req, res) => {
  const { listId, itemId } = req.params;
  const { accessCode } = req.body;

  const list = lists[listId];
  if (!list) {
    return res.status(404).json({ error: 'List not found' });
  }

  if (list.accessCode !== accessCode) {
    return res.status(403).json({ error: 'Invalid access code' });
  }

  list.items = list.items.filter(item => item.id !== itemId);
  res.json({ message: 'Item removed successfully!' });
});

module.exports = router;
