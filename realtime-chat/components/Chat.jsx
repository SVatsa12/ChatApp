"use client";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

let socket;

export default function Chat({ room = "main" }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [user, setUser] = useState("");
  const [username, setUsername] = useState("");
  const [hasJoined, setHasJoined] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesRef = useRef(null);
  const textareaRef = useRef(null);
  const emojiPickerRef = useRef(null);

  useEffect(() => {
    const savedUsername = localStorage.getItem("chatUsername");
    if (savedUsername) {
      setUsername(savedUsername);
      setUser(savedUsername);
      setHasJoined(true);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    
    // Use environment variable for socket URL, fallback to window.location.origin
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
    socket = io(socketUrl);

    socket.on("connect", () => {
      socket.emit("join-room", { room, user });
    });

    socket.on("system-message", (m) => {
      setMessages((s) => [...s, { ...m, system: true }]);
    });

    socket.on("new-message", (msg) => {
      setMessages((s) => [...s, msg]);
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, [room, user]);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTo({
        top: messagesRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [text]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function send() {
    const value = text.trim();
    if (!value || !user) return;
    socket.emit("send-message", { room, user, text: value });
    setText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }

  function onKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  function getInitials(username) {
    return username.slice(0, 2).toUpperCase();
  }

  function getAvatarColor(username) {
    const colors = [
      "bg-blue-500",
      "bg-purple-500", 
      "bg-pink-500",
      "bg-orange-500",
      "bg-green-500",
      "bg-teal-500",
      "bg-indigo-500",
      "bg-red-500"
    ];
    const index = username.charCodeAt(0) % colors.length;
    return colors[index];
  }

  function handleJoin(e) {
    e.preventDefault();
    const name = username.trim();
    if (!name) return;
    localStorage.setItem("chatUsername", name);
    setUser(name);
    setHasJoined(true);
  }

  function handleLogout() {
    localStorage.removeItem("chatUsername");
    setUser("");
    setUsername("");
    setHasJoined(false);
    if (socket) socket.disconnect();
  }

  function insertEmoji(emoji) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newText = text.substring(0, start) + emoji + text.substring(end);
    setText(newText);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + emoji.length, start + emoji.length);
    }, 0);
  }

  const emojiCategories = {
    smileys: ["😀", "😃", "😄", "😁", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🤩", "🥳"],
    gestures: ["👍", "👎", "👌", "✌️", "🤞", "🤟", "🤘", "🤙", "👈", "👉", "👆", "👇", "☝️", "✋", "🤚", "🖐️", "🖖", "👋", "🤝", "🙏", "💪", "🦾", "🦿", "🦵", "🦶"],
    hearts: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❤️‍🔥", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟"],
    animals: ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🐤", "🦆", "🦅", "🦉", "🦇", "🐺", "🐗"],
    food: ["🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍈", "🍒", "🍑", "🥭", "🍍", "🥥", "🥝", "🍅", "🍆", "🥑", "🥦", "🥬", "🥒", "🌶️", "🌽", "🥕", "🧄", "🧅", "🥔", "🍠", "🥐"],
    activities: ["⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉", "🥏", "🎱", "🪀", "🏓", "🏸", "🏒", "🏑", "🥍", "🏏", "🪃", "🥅", "⛳", "🪁", "🎯", "🎮", "🎰", "🎲", "🎳", "🎪", "🎭", "🎨"],
    symbols: ["❤️", "💯", "💢", "💬", "💭", "💤", "💮", "🔥", "✨", "🌟", "⭐", "💫", "💥", "💦", "💨", "🕳️", "💣", "💬", "👁️‍🗨️", "🗨️", "🗯️", "💭", "💤"]
  };

  if (!hasJoined) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="w-full max-w-md p-8 bg-gray-800/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-700/50">
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Welcome to Chat</h1>
            <p className="text-gray-400 text-sm">Enter your name to join the conversation</p>
          </div>
          
          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">
                Your Name
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your name..."
                maxLength={20}
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                autoFocus
              />
            </div>
            
            <button
              type="submit"
              disabled={!username.trim()}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-blue-500 disabled:hover:to-purple-600"
            >
              Join Chat
            </button>
          </form>
          
          <div className="mt-6 pt-6 border-t border-gray-700/50">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Your name will be visible to other users</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-gray-800/50 backdrop-blur-xl border-b border-gray-700/50 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm shadow-lg">
            RC
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">Realtime Chat</h1>
            <p className="text-xs text-gray-400">Online now</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-700/50 rounded-full">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm text-gray-300 font-medium">{user || "..."}</span>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700/50 rounded-lg transition-all"
            title="Leave chat"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div
        ref={messagesRef}
        className="flex-1 overflow-y-auto px-4 py-6 space-y-4"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.05) 0%, transparent 50%),
                           radial-gradient(circle at 80% 80%, rgba(168, 85, 247, 0.05) 0%, transparent 50%)`
        }}
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-gray-400 text-sm font-medium">No messages yet</p>
            <p className="text-gray-500 text-xs mt-1">Start the conversation! 👋</p>
          </div>
        )}

        {messages.map((m, index) => {
          if (m.system) {
            return (
              <div key={`system-${m.ts}-${index}`} className="flex justify-center my-4">
                <div className="px-4 py-1.5 bg-gray-800/40 backdrop-blur-sm rounded-full text-xs text-gray-400 border border-gray-700/50">
                  {m.text}
                </div>
              </div>
            );
          }

          const isMe = m.user === user;
          return (
            <div key={m.id ?? `${m.ts}-${index}`} className={`flex gap-2 ${isMe ? "justify-end" : "justify-start"} animate-slide-up`}>
              {!isMe && (
                <div className={`w-8 h-8 rounded-full ${getAvatarColor(m.user)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-lg`}>
                  {getInitials(m.user)}
                </div>
              )}
              <div className={`flex flex-col ${isMe ? "items-end" : "items-start"} max-w-[75%]`}>
                {!isMe && (
                  <span className="text-xs font-medium text-gray-400 mb-1 px-1">{m.user}</span>
                )}
                <div className={`group relative px-4 py-2.5 rounded-2xl shadow-lg ${
                  isMe 
                    ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-tr-md" 
                    : "bg-gray-800/90 backdrop-blur-sm text-gray-100 rounded-tl-md border border-gray-700/50"
                }`}>
                  <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">{m.text}</div>
                  <div className={`text-[10px] mt-1 ${isMe ? "text-blue-100/70" : "text-gray-500"}`}>
                    {new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  {isMe && (
                    <div className="absolute -right-1 bottom-0 w-0 h-0 border-l-8 border-l-blue-600 border-t-8 border-t-transparent"></div>
                  )}
                  {!isMe && (
                    <div className="absolute -left-1 bottom-0 w-0 h-0 border-r-8 border-r-gray-800/90 border-t-8 border-t-transparent"></div>
                  )}
                </div>
              </div>
              {isMe && (
                <div className={`w-8 h-8 rounded-full ${getAvatarColor(user)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-lg`}>
                  {getInitials(user)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Input Area */}
      <div className="px-4 py-4 bg-gray-800/50 backdrop-blur-xl border-t border-gray-700/50">
        <div className="max-w-4xl mx-auto relative">
          {/* Emoji Picker */}
          {showEmojiPicker && (
            <div 
              ref={emojiPickerRef}
              className="absolute bottom-full mb-2 left-0 w-full max-w-md bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-4 animate-slide-up"
            >
              <div className="flex gap-2 mb-3 overflow-x-auto pb-2 border-b border-gray-700">
                {Object.keys(emojiCategories).map((category) => (
                  <button
                    key={category}
                    className="px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors capitalize whitespace-nowrap"
                  >
                    {category}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-8 gap-2 max-h-64 overflow-y-auto">
                {Object.values(emojiCategories).flat().map((emoji, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      insertEmoji(emoji);
                      setShowEmojiPicker(false);
                    }}
                    className="text-2xl hover:bg-gray-700 rounded-lg p-2 transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-end gap-3 bg-gray-900/50 rounded-2xl p-2 border border-gray-700/50 shadow-xl">
            <button className="p-2.5 text-gray-400 hover:text-blue-400 transition-colors rounded-xl hover:bg-gray-800/50">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </button>
            
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKey}
              rows={1}
              placeholder="Type a message..."
              className="flex-1 bg-transparent text-gray-100 placeholder-gray-500 text-sm resize-none outline-none py-2.5 max-h-32 overflow-y-auto"
              style={{ minHeight: "20px" }}
            />
            
            <button 
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className={`p-2.5 transition-colors rounded-xl hover:bg-gray-800/50 ${showEmojiPicker ? 'text-blue-400' : 'text-gray-400 hover:text-blue-400'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            
            <button
              onClick={send}
              disabled={!text.trim()}
              className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg disabled:shadow-none"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Press <kbd className="px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-gray-400">Enter</kbd> to send, <kbd className="px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-gray-400">Shift + Enter</kbd> for new line
          </p>
        </div>
      </div>
    </div>
  );
}
