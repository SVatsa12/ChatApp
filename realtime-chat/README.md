# Realtime Chat App

A modern, real-time chat application built with Next.js, Socket.IO, and Tailwind CSS.

## Features

✨ Real-time messaging with Socket.IO  
👤 Custom username selection  
🎨 Modern Telegram-like UI with dark theme  
😊 Emoji picker with 150+ emojis  
💬 Message bubbles with avatars  
🔄 Auto-scroll to latest messages  
💾 Username persistence (localStorage)  
📱 Responsive design  

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS v4
- **Backend**: Node.js, Socket.IO
- **Styling**: Tailwind CSS with custom theme

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

## Deployment Options

### Option 1: Vercel (Frontend) + Railway (Backend) [RECOMMENDED]

#### Step 1: Deploy Socket.IO Server on Railway

1. **Push code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. **Deploy on Railway:**
   - Go to [Railway.app](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Add environment variable: `PORT=3000`
   - Railway will auto-deploy
   - Copy your Railway URL (e.g., `https://your-app.up.railway.app`)

#### Step 2: Deploy Frontend on Vercel

1. **Deploy to Vercel:**
   - Go to [Vercel.com](https://vercel.com)
   - Click "Add New" → "Project"
   - Import your GitHub repository
   - Add environment variable:
     ```
     NEXT_PUBLIC_SOCKET_URL=https://your-app.up.railway.app
     ```
   - Click "Deploy"

2. **Your chat app is now live!** 🎉
   - Share the Vercel URL with anyone worldwide
   - They can all chat together in real-time

### Option 2: Single Server Deployment (Railway/Render)

**On Railway:**
1. Create new project from GitHub
2. Set `PORT=3000`
3. Done! Your app will be at `https://your-app.up.railway.app`

**On Render:**
1. Create `render.yaml`:
   ```yaml
   services:
     - type: web
       name: realtime-chat
       env: node
       buildCommand: npm install
       startCommand: npm start
   ```
2. Connect GitHub and deploy

### Option 3: Heroku

```bash
# Install Heroku CLI, then:
heroku create your-chat-app
git push heroku main
heroku open
```

## Environment Variables

**Local Development** (`.env.local`):
```bash
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
PORT=3000
```

**Production**:
```bash
NEXT_PUBLIC_SOCKET_URL=https://your-deployed-server.com
```

## Project Structure

```
realtime-chat/
├── app/
│   ├── globals.css      # Tailwind styles
│   ├── layout.js        # Root layout
│   └── page.js          # Main page
├── components/
│   └── Chat.jsx         # Chat component
├── server.js            # Socket.IO server
├── package.json
├── .env.example         # Environment variables template
└── .gitignore
```

## Usage

1. Open the deployed URL
2. Enter your name
3. Start chatting!
4. Share the URL with friends - they can join from anywhere in the world

## Features

### Real-time Messaging
- Instant message delivery via WebSocket
- System notifications (user joined/left)
- Message timestamps
- Auto-scroll to latest messages

### User Interface
- Modern dark theme inspired by Telegram
- Glassmorphism effects
- Smooth animations
- Avatar circles with auto-generated colors
- Message bubbles with tail pointers

### Emoji Picker
- 7 categories: Smileys, Gestures, Hearts, Animals, Food, Activities, Symbols
- 150+ emojis
- Insert at cursor position
- Click outside to close

### Keyboard Shortcuts
- `Enter` - Send message
- `Shift + Enter` - New line

## Scripts

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

## Deployment Checklist

- [ ] Update `NEXT_PUBLIC_SOCKET_URL` in environment variables
- [ ] Ensure `PORT` is set correctly
- [ ] Test socket connection in production
- [ ] Verify CORS settings in `server.js`
- [ ] Share your deployed URL!

## Troubleshooting

**Socket connection fails:**
- Check `NEXT_PUBLIC_SOCKET_URL` environment variable
- Verify server is running and accessible
- Check browser console for errors

**Messages not appearing:**
- Ensure both users are connected
- Check server logs for errors
- Verify Socket.IO version compatibility

## After Deployment

✅ **Anyone worldwide can access your chat app!**
- Users don't need to be on the same WiFi
- Works across different countries, networks, and ISPs
- All users connect to the same server
- Real-time communication via WebSocket

Just share your deployed URL and start chatting! 🌍💬

## License

MIT
