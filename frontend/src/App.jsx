import { useState, useEffect, useRef } from "react";
import axios from "axios";
import Login from "./Login.jsx";

function App() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [mode, setMode] = useState("normal");
  const [dark, setDark] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat]);

  useEffect(() => {
    if (loggedIn) {
      fetchChats();
    }
  }, [loggedIn]);

  const fetchChats = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/chats", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!Array.isArray(res.data)) {
        return;
      }

      const formatted = res.data
        .slice()
        .reverse()
        .flatMap((c) => [
          { role: "user", text: c.message },
          { role: "ai", text: c.reply },
        ]);

      setChat(formatted);
    } catch (err) {
      console.log(err);
    }
  };

  const clearHistory = async () => {
    if (!window.confirm("Are you sure you want to delete all chat history?")) return;
    
    try {
      const token = localStorage.getItem("token");
      await axios.delete("http://localhost:5000/chats", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChat([]);
    } catch (err) {
      console.log(err);
      alert("Failed to clear history.");
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    setChat((prev) => [...prev, { role: "user", text: message }]);
    setLoading(true);
    
    // Fix: clear the text box immediately so the user can type the next question
    // without it being deleted when the AI finally replies
    const currentMessage = message; 
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("http://localhost:5000/chat", {
        message: currentMessage,
        mode,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setChat((prev) => [...prev, { role: "ai", text: res.data.reply }]);
    } catch {
      setChat((prev) => [...prev, { role: "ai", text: "❌ Error" }]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setLoggedIn(false);
    setChat([]);
  };

  if (!loggedIn) {
    return <Login onLogin={() => setLoggedIn(true)} />;
  }

  return (
    <div className={`${dark ? 'dark' : ''} h-screen flex flex-col font-sans transition-colors duration-300 ${dark ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>

      {/* Header */}
      <div className="flex justify-between items-center p-4 sm:p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xl z-10 shrink-0">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight drop-shadow-sm flex items-center gap-2">
          🎓 <span className="hidden sm:inline">Student Helper AI</span>
        </h1>
        <div className="flex items-center gap-2 sm:gap-4">
          <button type="button" onClick={() => clearHistory()} title="Clear chat history" className="p-2.5 bg-rose-500/10 hover:bg-rose-500/30 text-rose-100 rounded-full transition-all duration-300 backdrop-blur-md">🗑️</button>
          <button type="button" onClick={() => fetchChats()} title="Refresh chat history" className="p-2.5 bg-white/10 hover:bg-white/20 rounded-full transition-all hover:rotate-180 duration-500 backdrop-blur-md">🔄</button>
          <button type="button" onClick={() => setDark(!dark)} title="Toggle Dark Mode" className="p-2.5 bg-white/10 hover:bg-white/20 rounded-full transition-all duration-300 backdrop-blur-md">🌙</button>
          <button type="button" className="bg-rose-500/90 hover:bg-rose-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-md transition-all hover:-translate-y-0.5 active:scale-95 backdrop-blur-md ml-1" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {/* Modes */}
      <div className="flex flex-col gap-2 p-4 sm:p-6 shrink-0 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700/50 shadow-sm z-0">
        <div className="flex flex-wrap gap-2 sm:gap-4 justify-center max-w-3xl mx-auto w-full">
          <button type="button" onClick={() => setMode("normal")} className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl font-bold transition-all duration-300 shadow-sm transform hover:-translate-y-1 active:scale-95 flex-1 min-w-[100px] ${mode==="normal" ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-blue-500/30 shadow-lg border-transparent ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900" : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700"}`}>Normal</button>
          <button type="button" onClick={() => setMode("exam")} className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl font-bold transition-all duration-300 shadow-sm transform hover:-translate-y-1 active:scale-95 flex-1 min-w-[100px] ${mode==="exam" ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-orange-500/30 shadow-lg border-transparent ring-2 ring-orange-500 ring-offset-2 dark:ring-offset-slate-900" : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700"}`}>Exam</button>
          <button type="button" onClick={() => setMode("code")} className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl font-bold transition-all duration-300 shadow-sm transform hover:-translate-y-1 active:scale-95 flex-1 min-w-[100px] ${mode==="code" ? "bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-emerald-500/30 shadow-lg border-transparent ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-slate-900" : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700"}`}>Code</button>
          <button type="button" onClick={() => setMode("random")} className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl font-bold transition-all duration-300 shadow-sm transform hover:-translate-y-1 active:scale-95 flex-1 min-w-[100px] ${mode==="random" ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-purple-500/30 shadow-lg border-transparent ring-2 ring-purple-500 ring-offset-2 dark:ring-offset-slate-900" : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700"}`}>Random</button>
        </div>
        <div className="text-center text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
          Currently running in <span className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">{mode}</span> mode
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {chat.length === 0 && !loading && (
          <div className="h-full flex items-center justify-center text-slate-500 dark:text-slate-400">
            <p className="text-lg">Send a message to start chatting! 🚀</p>
          </div>
        )}
        {chat.map((c, i) => (
          <div key={i} className={`flex ${c.role==="user"?"justify-end":"justify-start"}`}>
            <div className={`p-4 sm:p-5 rounded-3xl max-w-[85%] sm:max-w-[75%] break-words whitespace-pre-wrap shadow-sm transition-all duration-300 leading-relaxed ${
              c.role==="user" ? "bg-blue-600 text-white rounded-br-sm shadow-blue-500/20" : "bg-white text-slate-800 border border-slate-100 rounded-bl-sm dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700"
            }`}>
              {c.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="p-5 rounded-3xl bg-slate-200/70 text-slate-600 rounded-bl-sm animate-pulse dark:bg-slate-800/80 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
              AI is computing...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-2" />
      </div>

      {/* Input */}
      <div className="p-4 sm:p-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex gap-3 max-w-4xl mx-auto w-full items-center relative">
          <input
            className="flex-1 p-4 sm:p-5 border-2 border-slate-200 rounded-full shadow-inner focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:focus:border-blue-500 text-base sm:text-lg pl-6"
            type="text"
            placeholder="Ask me anything..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                sendMessage();
              }
            }}
          />

          <button type="button" onClick={sendMessage} disabled={loading || !message.trim()} className={`absolute right-2 sm:right-3 p-3 sm:px-6 sm:py-3.5 rounded-full font-bold shadow-md transition-all flex items-center justify-center whitespace-nowrap ${
            loading || !message.trim() 
              ? "bg-slate-300 text-slate-500 cursor-not-allowed dark:bg-slate-700 dark:text-slate-400 shadow-none" 
              : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-500/40 hover:-translate-y-0.5 active:scale-95"
          }`}>
            <span className="hidden sm:inline mr-2">Send</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 -rotate-45 mb-px">
              <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;