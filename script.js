// ===========================
//  NORG AI — CHAT LOGIC
//  Powered by OpenRouter (Gemini Flash - Free)
// ===========================

// Mobile nav toggle
function toggleMenu() {
  const nav = document.getElementById('navMobile');
  nav.classList.toggle('open');
}

// ===========================
//  CONFIG
//  Get your FREE key at: https://openrouter.ai/keys
//  No credit card needed.
// ===========================

const OPENROUTER_API_KEY = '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';

const SYSTEM_PROMPT = `You are Norg, an AI assistant built by Norg AI. You are direct, helpful, and intelligent. You give clear, concise, useful answers. You don't add unnecessary caveats or excessive disclaimers. Be friendly but efficient — like a smart colleague who gives straight answers.`;

let conversationHistory = [];

function handleKey(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

function scrollToBottom() {
  const msgs = document.getElementById('chatMessages');
  msgs.scrollTop = msgs.scrollHeight;
}

function appendMessage(role, text, typing = false) {
  const msgs = document.getElementById('chatMessages');
  const wrapper = document.createElement('div');
  wrapper.className = `msg msg-${role === 'user' ? 'user' : 'norg'}`;

  const label = document.createElement('div');
  label.className = 'msg-label';
  label.textContent = role === 'user' ? 'YOU' : 'NORG';

  const bubble = document.createElement('div');
  bubble.className = `msg-text${typing ? ' typing' : ''}`;
  bubble.textContent = text;

  wrapper.appendChild(label);
  wrapper.appendChild(bubble);
  msgs.appendChild(wrapper);
  scrollToBottom();
  return bubble;
}

async function sendMessage() {
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');
  const userText = input.value.trim();
  if (!userText) return;

  input.value = '';
  input.disabled = true;
  sendBtn.disabled = true;
  sendBtn.textContent = '...';

  appendMessage('user', userText);
  conversationHistory.push({ role: 'user', content: userText });

  const typingBubble = appendMessage('norg', '', true);

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Norg AI',
      },
      body: JSON.stringify({
        model: 'google/gemini-flash-1.5',
        max_tokens: 900,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...conversationHistory,
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err?.error?.message || `API error: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || 'Sorry, I got an empty response.';

    typingBubble.classList.remove('typing');
    typingBubble.textContent = reply;
    scrollToBottom();

    conversationHistory.push({ role: 'assistant', content: reply });

  } catch (err) {
    typingBubble.classList.remove('typing');
    typingBubble.style.borderLeftColor = '#ef4444';
    typingBubble.textContent = getErrorMessage(err);
    scrollToBottom();
  } finally {
    input.disabled = false;
    sendBtn.disabled = false;
    sendBtn.textContent = 'Send →';
    input.focus();
  }
}

function getErrorMessage(err) {
  const msg = err.message || '';
  if (msg.includes('401') || msg.includes('auth') || msg.includes('key')) {
    return '⚠ Invalid API key. Go to https://openrouter.ai/keys, copy your free key, and paste it into script.js where it says YOUR_OPENROUTER_API_KEY_HERE.';
  }
  if (msg.includes('429') || msg.includes('rate')) {
    return '⚠ Rate limit hit. Wait a moment and try again.';
  }
  if (msg.includes('500') || msg.includes('overloaded')) {
    return '⚠ The AI service is temporarily busy. Try again in a few seconds.';
  }
  return `⚠ Error: ${msg}`;
}
