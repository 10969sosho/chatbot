(function () {
  // Prevent duplicate initialization
  if (window.MyChatbot) return;
  window.MyChatbot = { loaded: true };

  var currentScript = document.currentScript;
  if (!currentScript) {
    var scripts = document.getElementsByTagName("script");
    currentScript = scripts[scripts.length - 1];
  }

  var apiKey = currentScript && currentScript.getAttribute("data-api-key");
  var dataDomain = currentScript && currentScript.getAttribute("data-domain");
  var apiBase = currentScript && currentScript.getAttribute("data-api-base");
  if (!apiBase) {
    try {
      apiBase = new URL(currentScript.src).origin;
    } catch {
      apiBase = "";
    }
  }

  var domain = dataDomain || window.location.hostname;
  if (!apiKey) {
    console.error("[Chatbot] API Key is required.");
    return;
  }

  // Create Host Element
  var host = document.createElement("div");
  host.id = "chatbot-host-" + Math.random().toString(36).substr(2, 9);
  host.style.position = "fixed";
  host.style.zIndex = "2147483647";
  host.style.bottom = "0";
  host.style.right = "0";
  document.body.appendChild(host);

  // Attach Shadow DOM
  var shadow = host.attachShadow({ mode: "open" });

  // Styles
  var style = document.createElement("style");
  style.textContent = 
    ":host { font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; }" +
    ".cbw-btn { position: fixed; right: 18px; bottom: 18px; border: 0; border-radius: 999px; background: #18181b; color: #fff; padding: 12px 14px; font-weight: 600; font-size: 14px; cursor: pointer; box-shadow: 0 10px 30px rgba(0,0,0,0.18); transition: transform 0.2s; }" +
    ".cbw-btn:hover { transform: scale(1.05); }" +
    ".cbw-panel { position: fixed; right: 18px; bottom: 72px; width: 360px; max-width: calc(100vw - 36px); height: 520px; max-height: calc(100vh - 120px); background: #fff; border: 1px solid rgba(0,0,0,0.12); border-radius: 16px; overflow: hidden; box-shadow: 0 18px 60px rgba(0,0,0,0.2); display: none; flex-direction: column; }" +
    ".cbw-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; background: #18181b; color: #fff; font-weight: 600; font-size: 14px; }" +
    ".cbw-close { background: transparent; border: 0; color: #fff; font-size: 18px; cursor: pointer; line-height: 1; }" +
    ".cbw-body { flex: 1; padding: 12px; overflow-y: auto; background: #fafafa; display: flex; flex-direction: column; gap: 8px; }" +
    ".cbw-msg { display: flex; max-width: 85%; }" +
    ".cbw-user { align-self: flex-end; }" +
    ".cbw-bot { align-self: flex-start; }" +
    ".cbw-bubble { padding: 10px 12px; border-radius: 12px; font-size: 14px; line-height: 1.5; word-wrap: break-word; }" +
    ".cbw-user .cbw-bubble { background: #18181b; color: #fff; border-bottom-right-radius: 4px; }" +
    ".cbw-bot .cbw-bubble { background: #fff; color: #111827; border: 1px solid rgba(0,0,0,0.08); border-bottom-left-radius: 4px; }" +
    ".cbw-foot { padding: 10px; background: #fff; border-top: 1px solid rgba(0,0,0,0.08); position: relative; }" +
    ".cbw-input { width: 100%; height: 42px; border-radius: 12px; border: 1px solid rgba(0,0,0,0.14); padding: 0 48px 0 12px; font-size: 14px; outline: none; box-sizing: border-box; }" +
    ".cbw-input:focus { border-color: #18181b; }" +
    ".cbw-send { position: absolute; right: 18px; top: 50%; transform: translateY(-50%); height: 30px; border-radius: 6px; border: 0; background: #18181b; color: #fff; padding: 0 12px; font-weight: 600; font-size: 12px; cursor: pointer; }" +
    ".cbw-send:disabled { opacity: 0.5; cursor: default; }";
  
  shadow.appendChild(style);

  // UI Structure
  var wrapper = document.createElement("div");
  wrapper.innerHTML = 
    '<button class="cbw-btn" type="button">Chat</button>' +
    '<div class="cbw-panel">' +
      '<div class="cbw-head">' +
        '<span>Chatbot</span>' +
        '<button class="cbw-close" type="button">×</button>' +
      '</div>' +
      '<div class="cbw-body"></div>' +
      '<div class="cbw-foot">' +
        '<input class="cbw-input" type="text" placeholder="Tulis pertanyaan...">' +
        '<button class="cbw-send" type="button">Kirim</button>' +
      '</div>' +
    '</div>';
  
  shadow.appendChild(wrapper);

  // Elements
  var btn = wrapper.querySelector(".cbw-btn");
  var panel = wrapper.querySelector(".cbw-panel");
  var close = wrapper.querySelector(".cbw-close");
  var body = wrapper.querySelector(".cbw-body");
  var input = wrapper.querySelector(".cbw-input");
  var send = wrapper.querySelector(".cbw-send");

  // State
  var opened = false;

  function setOpen(open) {
    opened = open;
    panel.style.display = open ? "flex" : "none";
    btn.textContent = open ? "Tutup" : "Chat";
    if (open) setTimeout(function () { input.focus(); }, 100);
  }

  function append(role, text) {
    var msg = document.createElement("div");
    msg.className = "cbw-msg " + (role === "user" ? "cbw-user" : "cbw-bot");
    var bubble = document.createElement("div");
    bubble.className = "cbw-bubble";
    bubble.textContent = text;
    msg.appendChild(bubble);
    body.appendChild(msg);
    body.scrollTop = body.scrollHeight;
  }

  // Initial greeting
  append("bot", "Halo! Tanyakan sesuatu berdasarkan dokumen yang diupload.");

  // Events
  btn.addEventListener("click", function () { setOpen(!opened); });
  close.addEventListener("click", function () { setOpen(false); });

  function sendMessage() {
    var text = input.value.trim();
    if (!text) return;
    
    input.value = "";
    append("user", text);
    
    send.disabled = true;
    input.disabled = true;

    // Timeout wrapper
    var controller = new AbortController();
    var timeoutId = setTimeout(function() { controller.abort(); }, 20000); // 20s timeout

    fetch(apiBase + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey: apiKey, message: text, domain: domain }),
      signal: controller.signal
    })
    .then(function(res) {
      clearTimeout(timeoutId);
      if (!res.ok) {
        return res.json().then(function(j) { throw new Error(j.error || "Request failed"); });
      }
      return res.json();
    })
    .then(function(data) {
      if (!data.ok) throw new Error(data.error || "Unknown error");
      append("bot", data.answer);
    })
    .catch(function(err) {
      if (err.name === 'AbortError') {
         append("bot", "Waktu habis (timeout). Silakan coba lagi.");
      } else {
         append("bot", err.message || "Terjadi kesalahan.");
      }
    })
    .finally(function() {
      send.disabled = false;
      input.disabled = false;
      input.focus();
    });
  }

  send.addEventListener("click", sendMessage);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") sendMessage();
  });

})();
