// app.js – Virex AI logic with memory, file, speech, and image simulation

(function() {
  'use strict';

  // ----- DOM refs -----
  const chatArea = document.getElementById('chatArea');
  const userInput = document.getElementById('userInput');
  const sendBtn = document.getElementById('sendBtn');
  const fileUpload = document.getElementById('fileUpload');

  // ----- Memory & state -----
  const memory = {
    userName: 'LeoSkyler',
    lastContext: [],
    userPrefs: { theme: 'futuristic' }
  };

  let recentChats = [];
  const BOT_NAME = 'Virex';

  // ----- Helper: add message to UI -----
  function addMessage(text, sender, fileInfo = null) {
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    let content = text;
    if (fileInfo) {
      content += `<div class="file-preview"><i class="fas fa-file"></i> ${fileInfo.name} (${(fileInfo.size/1024).toFixed(1)} KB)</div>`;
    }
    div.innerHTML = content + `<div class="msg-time">${new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>`;
    chatArea.appendChild(div);
    chatArea.scrollTop = chatArea.scrollHeight;

    recentChats.push({ sender, text, time: Date.now() });
    if (recentChats.length > 50) recentChats.shift();
  }

  // ----- AI reply generator (with memory & identity) -----
  function getVirexReply(userMsg) {
    const lower = userMsg.toLowerCase();
    memory.lastContext.push(userMsg);
    if (memory.lastContext.length > 10) memory.lastContext.shift();

    let reply = '';
    if (lower.includes('your name') || lower.includes('who are you')) {
      reply = `I am ${BOT_NAME}, your futuristic AI companion. I remember our conversations.`;
    } else if (lower.includes('memory') || lower.includes('remember')) {
      reply = `I remember you're ${memory.userName}. I store context and preferences. You asked: "${memory.lastContext.slice(-2).join('", "')}"`;
    } else if (lower.includes('hello') || lower.includes('hi ')) {
      reply = `Hello ${memory.userName}! How can I brighten your day?`;
    } else if (lower.includes('generate image') || lower.includes('create image')) {
      reply = `✨ I'll generate a futuristic image for you. (Simulated: check your console)`;
      console.log('VIREX generate image: ', userMsg);
    } else if (lower.includes('edit image')) {
      reply = `🖌️ I can edit images. Upload one and tell me what to change. (Simulated)`;
    } else if (lower.includes('speak') || lower.includes('say')) {
      reply = `🔊 Virex speaking: "${userMsg.replace(/speak|say/i,'').trim() || 'Hello world!'}"`;
      speakText(reply);
    } else if (lower.includes('upload') || lower.includes('file')) {
      reply = `📎 I see you uploaded a file. I'll analyze it (simulated).`;
    } else {
      reply = `🤖 Virex here. I'm processing your request: "${userMsg}". I can generate, edit images, speak, and remember.`;
    }
    return reply;
  }

  // ----- Text-to-speech -----
  function speakText(text) {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = speechSynthesis.getVoices().find(v => v.lang.includes('en'));
      utterance.rate = 0.9;
      speechSynthesis.speak(utterance);
    } else {
      console.warn('speech not supported');
    }
  }

  // ----- Handle send message -----
  function handleSend() {
    const msg = userInput.value.trim();
    if (!msg) return;
    addMessage(msg, 'user');
    userInput.value = '';

    setTimeout(() => {
      const reply = getVirexReply(msg);
      addMessage(reply, 'bot');
      // Simulate image generation feedback
      if (msg.toLowerCase().includes('generate image') || msg.toLowerCase().includes('create image')) {
        setTimeout(() => {
          addMessage('🖼️ (simulated image) Virex generated a beautiful neon cityscape.', 'bot');
        }, 400);
      }
    }, 300);
  }

  // ----- Event listeners -----
  sendBtn.addEventListener('click', handleSend);
  userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSend(); });

  // File upload
  fileUpload.addEventListener('change', function(e) {
    if (this.files && this.files[0]) {
      const file = this.files[0];
      addMessage(`📎 Uploaded: ${file.name}`, 'user', { name: file.name, size: file.size });
      setTimeout(() => {
        addMessage(`📂 Virex received "${file.name}". I can analyze or edit if you ask.`, 'bot');
      }, 400);
      this.value = '';
    }
  });

  // ----- Feature pills -----
  document.getElementById('genImgBtn').addEventListener('click', function() {
    userInput.value = 'generate image of futuristic city';
    handleSend();
  });
  document.getElementById('editImgBtn').addEventListener('click', function() {
    userInput.value = 'edit image add neon glow';
    handleSend();
  });
  document.getElementById('speakBtn').addEventListener('click', function() {
    const lastMsg = chatArea.lastElementChild;
    if (lastMsg && lastMsg.classList.contains('bot')) {
      const text = lastMsg.textContent.replace(/[0-9:]/g, '').trim();
      speakText(text || 'Virex is speaking.');
    } else {
      speakText('Virex is ready to speak.');
    }
  });
  document.getElementById('clearChatBtn').addEventListener('click', function() {
    chatArea.innerHTML = '';
    addMessage('🧹 Chat cleared. Virex is still here.', 'bot');
    recentChats = [];
  });

  // ----- Account & recent (demo) -----
  document.getElementById('accountIcon').addEventListener('click', function() {
    alert(`👤 Account: ${memory.userName}\nMemory: ${memory.lastContext.length} context tokens\n💾 You can create account with Virex.`);
  });
  document.getElementById('recentIcon').addEventListener('click', function() {
    if (recentChats.length === 0) {
      alert('No recent chats yet.');
      return;
    }
    const recentList = recentChats.slice(-6).map(c => `${c.sender}: ${c.text.substring(0,30)}...`).join('\n');
    alert(`📋 Recent chats:\n${recentList}`);
  });

  // ----- Expose API for debugging -----
  window.virex = {
    generateImage: (prompt) => { console.log('🧠 Virex generating:', prompt); return 'simulated image'; },
    editImage: (file, instruction) => { console.log('🖌️ Virex editing:', instruction); return 'simulated edited image'; },
    memory: memory,
    recentChats: recentChats
  };

  console.log(`🤖 ${BOT_NAME} initialized. Memory active.`);

  // Greeting after load
  setTimeout(() => {
    addMessage('💡 Try uploading a photo or ask me to generate an image!', 'bot');
  }, 600);

})();
