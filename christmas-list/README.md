# 🎄 AI-Powered Christmas List

A modern, intelligent Christmas wish list application with AI-powered features using OpenRouter integration.

## ✨ Features

- **Create & Share Lists**: Create your personal Christmas list and share with friends and family
- **AI Project Assistant**: Describe your home projects and get AI-suggested items automatically
- **Privacy Protection**: Purchased items are hidden from the list owner
- **AI Shopping Assistant**: Get intelligent gift recommendations with reasoning
- **Priority System**: Mark items as high, medium, or low priority
- **Purchase Tracking**: Track who purchased what (hidden from list owner)
- **Clean, Modern UI**: Beautiful gradient design with responsive layout

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- OpenRouter API key (get one at https://openrouter.ai/keys)

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd christmas-list
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` and add your OpenRouter API key**:
   ```
   PORT=3000
   OPENROUTER_API_KEY=your_actual_api_key_here
   ```

5. **Start the server**:
   ```bash
   npm start
   ```

6. **Open your browser**:
   Navigate to `http://localhost:3000`

## 🎯 How to Use

### For List Owners

1. **Create Your List**:
   - Click "Create My List"
   - Enter your name
   - Save your List ID and Access Code (share List ID only!)

2. **Add Items Manually**:
   - Fill in item name, description, link, and priority
   - Click "Add to List"

3. **Use AI Assistant**:
   - Describe a home project (e.g., "building a workbench")
   - Get AI-suggested items
   - Add suggestions directly to your list

4. **Privacy**:
   - Purchased items automatically disappear from your view
   - You won't know what's been bought for you!

### For Gift Shoppers

1. **Access a List**:
   - Click "Access Existing List"
   - Select "I'm Shopping for Someone"
   - Enter the List ID shared with you

2. **Get AI Recommendations**:
   - Enter your relationship (friend, family, etc.)
   - Optionally add your budget
   - Get AI-powered gift suggestions with reasoning

3. **Mark Purchases**:
   - Click "Mark as Purchased" on an item
   - Enter your name
   - Item is now hidden from the list owner

## 🤖 AI Features

### AI Project Assistant
Analyzes your home project descriptions and suggests relevant tools, materials, or items that would be useful. Uses OpenRouter's AI models to understand context and provide practical recommendations.

### AI Shopping Assistant
Helps gift shoppers by:
- Analyzing all available items on the list
- Considering priority levels
- Factoring in your relationship and budget
- Providing thoughtful reasoning for recommendations

## 🛠️ Tech Stack

- **Backend**: Node.js, Express
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **AI Integration**: OpenRouter API (supports multiple AI models)
- **Storage**: In-memory (can be extended to database)

## 📝 API Endpoints

### List Management
- `POST /api/list/create` - Create a new list
- `GET /api/list/:listId/owner/:accessCode` - Get list (owner view)
- `GET /api/list/:listId/shopper` - Get list (shopper view)
- `POST /api/list/:listId/items` - Add item to list
- `DELETE /api/list/:listId/items/:itemId` - Remove item

### Purchase Management
- `POST /api/purchase/:listId/items/:itemId/purchase` - Mark item as purchased
- `POST /api/purchase/:listId/items/:itemId/unpurchase` - Unmark item

### AI Features
- `POST /api/ai/suggest-items` - Get AI suggestions based on project
- `POST /api/ai/gift-recommendation` - Get AI gift recommendations

## 🔐 Security Notes

- Keep your Access Code private (only share List ID)
- Access Code required for adding/removing items
- In production, consider adding:
  - Database storage
  - User authentication
  - Rate limiting
  - HTTPS

## 🎨 Customization

### Change AI Model
Edit `src/routes/ai.js` and change the model parameter:
```javascript
model: 'openai/gpt-4', // or any other OpenRouter-supported model
```

### Styling
Edit `public/styles.css` to customize colors, fonts, and layout.

## 📦 Deployment

For production deployment:
1. Use a proper database (PostgreSQL, MongoDB, etc.)
2. Set up environment variables on your hosting platform
3. Enable HTTPS
4. Consider adding authentication
5. Set up rate limiting for AI endpoints

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT License - feel free to use for personal or commercial projects.

## 🎅 Happy Holidays!

May your Christmas list be filled with joy and the perfect gifts! 🎁
