// app.js – Virex AI with enhanced, relevant responses

(function() {
  'use strict';

  const chatArea = document.getElementById('chatArea');
  const userInput = document.getElementById('userInput');
  const sendBtn = document.getElementById('sendBtn');
  const fileUpload = document.getElementById('fileUpload');

  // Memory
  const memory = {
    userName: 'LeoSkyler',
    lastContext: [],
  };
  let recentChats = [];
  const BOT_NAME = 'Virex';

  // ---------- Knowledge base ----------
  const knowledge = {
    'science': 'Science is a systematic enterprise that builds and organizes knowledge in the form of testable explanations and predictions about the universe. It relies on observation, experimentation, and peer review.',
    'what is science': 'Science is a systematic enterprise that builds and organizes knowledge in the form of testable explanations and predictions about the universe.',
    'physics': 'Physics is the natural science that studies matter, its motion and behavior through space and time, and the related entities of energy and force.',
    'chemistry': 'Chemistry is the study of matter—its composition, properties, and how it changes through chemical reactions.',
    'biology': 'Biology is the study of living organisms, their structure, function, growth, evolution, and distribution.',
    'astronomy': 'Astronomy is the study of celestial objects, space, and the universe as a whole.',
    'technology': 'Technology is the application of scientific knowledge for practical purposes, especially in industry and everyday life.',
    'artificial intelligence': 'Artificial intelligence (AI) is the simulation of human intelligence processes by machines, especially computer systems.',
    'machine learning': 'Machine learning is a subset of AI that enables systems to learn and improve from experience without being explicitly programmed.',
    'quantum': 'Quantum mechanics is a fundamental theory in physics that describes the physical properties of nature at the scale of atoms and subatomic particles.',
    'climate': 'Climate change refers to long-term shifts in temperatures and weather patterns, mainly driven by human activities like burning fossil fuels.',
  };

  // ----- Helper: add message -----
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

  // ----- Intelligent reply generator -----
  function getVirexReply(userMsg) {
    const lower = userMsg.toLowerCase().trim();
    memory.lastContext.push(userMsg);
    if (memory.lastContext.length > 10) memory.lastContext.shift();

    // 1. Check for known facts (exact or partial match)
    for (let [key, value] of Object.entries(knowledge)) {
      if (lower.includes(key) || lower.includes(key.split(' ').join(''))) {
        return `📚 ${value}`;
      }
    }

    // 2. Identity / name questions
    if (lower.includes('your name') || lower.includes('who are you')) {
      return `I am ${BOT_NAME}, your futuristic AI companion. I'm designed to assist with knowledge, creativity, and conversation.`;
    }

    // 3. Memory / context
    if (lower.includes('memory') || lower.includes('remember')) {
      const last = memory.lastContext.slice(-2).join('", "');
      return `🧠 I remember you're ${memory.userName}. Our recent topics: "${last}". I keep track of context to help you better.`;
    }

    // 4. Greetings
    if (lower.match(/^(hi|hello|hey|good morning|good afternoon|good evening)/)) {
      const greetings = [
        `Hello ${memory.userName}! How can I assist you today?`,
        `Hey there, ${memory.userName}! Ready to explore some ideas?`,
        `Hi! I'm all ears, ${memory.userName}. What's on your mind?`
      ];
      return greetings[Math.floor(Math.random() * greetings.length)];
    }

    // 5. Image generation / editing
    if (lower.includes('generate image') || lower.includes('create image') || lower.includes('draw')) {
      console.log('VIREX generate image: ', userMsg);
      return `✨ I'll generate a futuristic image for you. (Simulated – open console for details)`;
    }
    if (lower.includes('edit image') || lower.includes('modify image')) {
      return `🖌️ I can edit images. Upload one and tell me what changes you'd like. (Simulated)`;
    }

    // 6. Speak / say
    if (lower.includes('speak') || lower.includes('say')) {
      const phrase = userMsg.replace(/speak|say/i,'').trim() || 'Hello world!';
      speakText(`Virex says: ${phrase}`);
      return `🔊 Speaking: "${phrase}"`;
    }

    // 7. File upload mention
    if (lower.includes('upload') || lower.includes('file')) {
      return `📎 I see you uploaded a file. I'll analyze it (simulated). You can ask me to summarize or edit it.`;
    }

    // 8. Fallback – offer help and ask for clarification
    const fallbacks = [
      `🤔 That's an interesting question. I don't have a ready answer right now, but I can try to help if you rephrase or ask something more specific.`,
      `💡 I'm still learning, but I can search my knowledge base. Could you narrow it down?`,
      `🔍 I'm not sure about that yet. Try asking about science, technology, physics, or maybe something else I might know.`
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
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

  // ----- Handle send -----
  function handleSend() {
    const msg = userInput.value.trim();
    if (!msg) return;
    addMessage(msg, 'user');
    userInput.value = '';

    setTimeout(() => {
      const reply = getVirexReply(msg);
      addMessage(reply, 'bot');
      // Simulate image generation if requested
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

  // Feature pills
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

  // Account & recent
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

  // Expose API
  window.virex = {
    generateImage: (prompt) => { console.log('🧠 Virex generating:', prompt); return 'simulated image'; },
    editImage: (file, instruction) => { console.log('🖌️ Virex editing:', instruction); return 'simulated edited image'; },
    memory: memory,
    recentChats: recentChats
  };

  console.log(`🤖 ${BOT_NAME} initialized with improved knowledge base.`);

  setTimeout(() => {
    addMessage('💡 I now give better answers! Try asking "What is science" or "What is AI".', 'bot');
  }, 600);
})();
