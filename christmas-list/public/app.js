// App State
let currentList = null;
let currentAccessCode = null;
let isOwner = false;
let currentItemForPurchase = null;

const API_URL = window.location.origin + '/api';

// Screen Navigation
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  document.getElementById(screenId).classList.add('active');
}

function showCreateList() {
  hideAllForms();
  document.getElementById('createListForm').classList.remove('hidden');
}

function showAccessList() {
  hideAllForms();
  document.getElementById('accessListForm').classList.remove('hidden');
}

function showOwnerAccess() {
  document.getElementById('ownerAccessForm').classList.remove('hidden');
  document.getElementById('shopperAccessForm').classList.add('hidden');
}

function showShopperAccess() {
  document.getElementById('shopperAccessForm').classList.remove('hidden');
  document.getElementById('ownerAccessForm').classList.add('hidden');
}

function hideAllForms() {
  document.getElementById('createListForm').classList.add('hidden');
  document.getElementById('accessListForm').classList.add('hidden');
  document.getElementById('ownerAccessForm').classList.add('hidden');
  document.getElementById('shopperAccessForm').classList.add('hidden');
}

function logout() {
  currentList = null;
  currentAccessCode = null;
  isOwner = false;
  showScreen('welcomeScreen');
  hideAllForms();
}

// List Creation
async function createList() {
  const ownerName = document.getElementById('ownerName').value.trim();

  if (!ownerName) {
    alert('Please enter your name');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/list/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerName })
    });

    const data = await response.json();

    if (response.ok) {
      alert(`List created successfully!\n\nList ID: ${data.listId}\nAccess Code: ${data.accessCode}\n\nShare the List ID with friends and family. Keep your Access Code private!`);

      // Auto-login as owner
      currentList = data.listId;
      currentAccessCode = data.accessCode;
      isOwner = true;

      await loadOwnerList();
    } else {
      alert('Error: ' + data.error);
    }
  } catch (error) {
    alert('Error creating list: ' + error.message);
  }
}

// Access List
async function accessAsOwner() {
  const listId = document.getElementById('ownerListId').value.trim();
  const accessCode = document.getElementById('ownerAccessCode').value.trim();

  if (!listId || !accessCode) {
    alert('Please enter both List ID and Access Code');
    return;
  }

  currentList = listId;
  currentAccessCode = accessCode;
  isOwner = true;

  await loadOwnerList();
}

async function accessAsShopper() {
  const listId = document.getElementById('shopperListId').value.trim();

  if (!listId) {
    alert('Please enter a List ID');
    return;
  }

  currentList = listId;
  isOwner = false;

  await loadShopperList();
}

// Load Lists
async function loadOwnerList() {
  try {
    const response = await fetch(`${API_URL}/list/${currentList}/owner/${currentAccessCode}`);
    const data = await response.json();

    if (response.ok) {
      document.getElementById('displayListId').textContent = data.id;
      document.getElementById('displayAccessCode').textContent = data.accessCode;
      renderOwnerItems(data.items);
      showScreen('ownerScreen');
    } else {
      alert('Error: ' + data.error);
      logout();
    }
  } catch (error) {
    alert('Error loading list: ' + error.message);
    logout();
  }
}

async function loadShopperList() {
  try {
    const response = await fetch(`${API_URL}/list/${currentList}/shopper`);
    const data = await response.json();

    if (response.ok) {
      document.getElementById('listOwnerName').textContent = data.ownerName;
      renderShopperItems(data.items);
      showScreen('shopperScreen');
    } else {
      alert('Error: ' + data.error);
      logout();
    }
  } catch (error) {
    alert('Error loading list: ' + error.message);
    logout();
  }
}

// Add Item
async function addItem() {
  const name = document.getElementById('itemName').value.trim();
  const description = document.getElementById('itemDescription').value.trim();
  const url = document.getElementById('itemUrl').value.trim();
  const priority = document.getElementById('itemPriority').value;

  if (!name) {
    alert('Please enter an item name');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/list/${currentList}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, url, priority, accessCode: currentAccessCode })
    });

    const data = await response.json();

    if (response.ok) {
      // Clear form
      document.getElementById('itemName').value = '';
      document.getElementById('itemDescription').value = '';
      document.getElementById('itemUrl').value = '';
      document.getElementById('itemPriority').value = 'medium';

      // Reload list
      await loadOwnerList();
    } else {
      alert('Error: ' + data.error);
    }
  } catch (error) {
    alert('Error adding item: ' + error.message);
  }
}

// Remove Item
async function removeItem(itemId) {
  if (!confirm('Are you sure you want to remove this item?')) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/list/${currentList}/items/${itemId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessCode: currentAccessCode })
    });

    const data = await response.json();

    if (response.ok) {
      await loadOwnerList();
    } else {
      alert('Error: ' + data.error);
    }
  } catch (error) {
    alert('Error removing item: ' + error.message);
  }
}

// AI Suggestions
async function getAISuggestions() {
  const projectDescription = document.getElementById('projectDescription').value.trim();

  if (!projectDescription) {
    alert('Please describe your home project');
    return;
  }

  const suggestionsDiv = document.getElementById('aiSuggestions');
  suggestionsDiv.innerHTML = '<p>🤖 AI is thinking...</p>';
  suggestionsDiv.classList.remove('hidden');

  try {
    const response = await fetch(`${API_URL}/ai/suggest-items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectDescription })
    });

    const data = await response.json();

    if (response.ok) {
      renderSuggestions(data.suggestions);
    } else {
      suggestionsDiv.innerHTML = `<p style="color: red;">Error: ${data.error}</p>`;
      if (data.details) {
        suggestionsDiv.innerHTML += `<p class="small">${data.details}</p>`;
      }
    }
  } catch (error) {
    suggestionsDiv.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
  }
}

function renderSuggestions(suggestions) {
  const suggestionsDiv = document.getElementById('aiSuggestions');

  if (!Array.isArray(suggestions) || suggestions.length === 0) {
    suggestionsDiv.innerHTML = '<p>No suggestions available. Try describing your project differently.</p>';
    return;
  }

  let html = '<h4>AI Suggestions:</h4>';
  suggestions.forEach(suggestion => {
    html += `
      <div class="suggestion-item">
        <h4>${suggestion.name}</h4>
        <p>${suggestion.description}</p>
        <span class="priority-badge priority-${suggestion.priority || 'medium'}">${suggestion.priority || 'medium'} priority</span>
        <button onclick="addSuggestion('${escapeHtml(suggestion.name)}', '${escapeHtml(suggestion.description)}', '${suggestion.priority || 'medium'}')" class="btn btn-primary" style="margin-top: 10px;">Add to List</button>
      </div>
    `;
  });

  suggestionsDiv.innerHTML = html;
}

async function addSuggestion(name, description, priority) {
  try {
    const response = await fetch(`${API_URL}/list/${currentList}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: unescapeHtml(name),
        description: unescapeHtml(description),
        priority,
        accessCode: currentAccessCode
      })
    });

    const data = await response.json();

    if (response.ok) {
      alert('Item added to your list!');
      await loadOwnerList();
    } else {
      alert('Error: ' + data.error);
    }
  } catch (error) {
    alert('Error adding item: ' + error.message);
  }
}

// Gift Recommendation
async function getGiftRecommendation() {
  const relationship = document.getElementById('shopperRelationship').value.trim();
  const budget = document.getElementById('shopperBudget').value.trim();

  try {
    const response = await fetch(`${API_URL}/list/${currentList}/shopper`);
    const listData = await response.json();

    if (!response.ok) {
      alert('Error loading list');
      return;
    }

    const availableItems = listData.items.filter(item => !item.purchased);

    if (availableItems.length === 0) {
      alert('All items have been purchased!');
      return;
    }

    const recommendationDiv = document.getElementById('aiRecommendation');
    recommendationDiv.innerHTML = '<p>🤖 AI is analyzing the list...</p>';
    recommendationDiv.classList.remove('hidden');

    const aiResponse = await fetch(`${API_URL}/ai/gift-recommendation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: availableItems, budget, relationship })
    });

    const aiData = await aiResponse.json();

    if (aiResponse.ok) {
      recommendationDiv.innerHTML = `
        <h4>🎁 AI Recommendation:</h4>
        <p>${aiData.recommendation}</p>
      `;
    } else {
      recommendationDiv.innerHTML = `<p style="color: red;">Error: ${aiData.error}</p>`;
    }
  } catch (error) {
    document.getElementById('aiRecommendation').innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
  }
}

// Purchase Management
function showPurchaseModal(itemId) {
  currentItemForPurchase = itemId;
  document.getElementById('purchaserModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('purchaserModal').classList.add('hidden');
  document.getElementById('purchaserName').value = '';
  currentItemForPurchase = null;
}

async function confirmPurchase() {
  const purchaserName = document.getElementById('purchaserName').value.trim();

  if (!purchaserName) {
    alert('Please enter your name');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/purchase/${currentList}/items/${currentItemForPurchase}/purchase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ purchaserName })
    });

    const data = await response.json();

    if (response.ok) {
      closeModal();
      await loadShopperList();
    } else {
      alert('Error: ' + data.error);
    }
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

async function unpurchaseItem(itemId, purchaserName) {
  const name = prompt('Enter your name to unpurchase this item:', purchaserName);

  if (!name) return;

  try {
    const response = await fetch(`${API_URL}/purchase/${currentList}/items/${itemId}/unpurchase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ purchaserName: name })
    });

    const data = await response.json();

    if (response.ok) {
      await loadShopperList();
    } else {
      alert('Error: ' + data.error);
    }
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// Render Functions
function renderOwnerItems(items) {
  const container = document.getElementById('ownerItemsList');

  if (items.length === 0) {
    container.innerHTML = '<div class="empty-state">No items yet. Add your first wish!</div>';
    return;
  }

  let html = '';
  items.forEach(item => {
    html += `
      <div class="item-card priority-${item.priority}">
        <div class="item-header">
          <div class="item-title">${escapeHtml(item.name)}</div>
          <span class="priority-badge priority-${item.priority}">${item.priority}</span>
        </div>
        ${item.description ? `<p class="item-description">${escapeHtml(item.description)}</p>` : ''}
        ${item.url ? `<a href="${escapeHtml(item.url)}" target="_blank" class="item-link">View Link →</a>` : ''}
        <div class="item-actions">
          <button onclick="removeItem('${item.id}')" class="btn btn-danger">Remove</button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function renderShopperItems(items) {
  const container = document.getElementById('shopperItemsList');

  if (items.length === 0) {
    container.innerHTML = '<div class="empty-state">This list is empty.</div>';
    return;
  }

  let html = '';
  items.forEach(item => {
    const cardClass = item.purchased ? 'item-card purchased' : `item-card priority-${item.priority}`;

    html += `
      <div class="${cardClass}">
        <div class="item-header">
          <div class="item-title">${escapeHtml(item.name)}</div>
          <span class="priority-badge priority-${item.priority}">${item.priority}</span>
        </div>
        ${item.description ? `<p class="item-description">${escapeHtml(item.description)}</p>` : ''}
        ${item.url ? `<a href="${escapeHtml(item.url)}" target="_blank" class="item-link">View Link →</a>` : ''}

        ${item.purchased ? `
          <div class="purchased-badge">✓ Purchased by ${escapeHtml(item.purchasedBy)}</div>
          <div class="item-actions">
            <button onclick="unpurchaseItem('${item.id}', '${escapeHtml(item.purchasedBy)}')" class="btn btn-secondary">Unpurchase</button>
          </div>
        ` : `
          <div class="item-actions">
            <button onclick="showPurchaseModal('${item.id}')" class="btn btn-success">Mark as Purchased</button>
          </div>
        `}
      </div>
    `;
  });

  container.innerHTML = html;
}

// Utility Functions
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function unescapeHtml(text) {
  const div = document.createElement('div');
  div.innerHTML = text;
  return div.textContent;
}
