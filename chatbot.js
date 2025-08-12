const API_KEY = "API_KEY"; 
const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");

let conversationHistory = [];

function appendMessage(role, text) {
  const messageDiv = document.createElement("div");
  messageDiv.className = `message ${role === "user" ? "user-msg" : "bot-msg"}`;

  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";
  bubble.innerText = text;

  messageDiv.appendChild(bubble);
  chatBox.appendChild(messageDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function callGeminiAPI(history) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;
  const requestBody = { contents: history };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    const data = await res.json();
    console.log("Phản hồi từ Gemini:", data);

    if (
      data &&
      data.candidates &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts.length > 0
    ) {
      return data.candidates[0].content.parts[0].text;
    } else {
      return "Không nhận được phản hồi từ mô hình.";
    }
  } catch (error) {
    console.error("Lỗi gọi API:", error);
    return "Đã xảy ra lỗi khi gọi API.";
  }
}

async function sendMessage() {
  const message = userInput.value.trim();
  if (!message) return;

  appendMessage("user", message);
  userInput.value = "";

  conversationHistory.push({ role: "user", parts: [{ text: message }] });

  const response = await callGeminiAPI(conversationHistory);

  conversationHistory.push({ role: "model", parts: [{ text: response }] });

  appendMessage("bot", response);
}

sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    sendMessage();
  }
});
