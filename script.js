const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatWindow = document.getElementById("chatWindow");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");
const latestQuestion = document.getElementById("latestQuestion");
const questionText = document.getElementById("questionText");

// replace this with your deployed cloudflare worker url
const workerURL = "https://loreal-chatbot-api.dishaadbhat.workers.dev";

let messages = [];

function addMessage(text, type) {
  const bubble = document.createElement("div");
  bubble.className = `msg ${type}`;
  bubble.textContent = text;
  chatWindow.appendChild(bubble);
  chatWindow.scrollTop = chatWindow.scrollHeight;
  return bubble;
}

function startChat() {
  messages = [];
  chatWindow.replaceChildren();
  questionText.textContent = "";
  latestQuestion.hidden = true;

  addMessage(
    "Hi! I'm your L'Oréal beauty advisor. What products or routines can I help you explore today?",
    "ai"
  );
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const question = userInput.value.trim();
  if (!question || sendBtn.disabled) return;

  questionText.textContent = question;
  latestQuestion.hidden = false;
  addMessage(question, "user");
  userInput.value = "";

  sendBtn.disabled = true;
  clearBtn.disabled = true;
  const loading = addMessage("Thinking...", "ai");

  // keep recent messages so follow-up questions have context
  const requestMessages = [
    ...messages.slice(-18),
    { role: "user", content: question }
  ];

  try {
    const response = await fetch(workerURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: requestMessages })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "The request failed");
    }

    const answer = data.choices?.[0]?.message?.content;
    if (!answer) throw new Error("No response was returned");

    loading.remove();
    addMessage(answer, "ai");

    messages = [
      ...requestMessages,
      { role: "assistant", content: answer }
    ];
  } catch (error) {
    loading.remove();
    addMessage(
      "Sorry, I couldn't connect right now. Please try again.",
      "ai error"
    );
    console.error("chat error:", error);
  } finally {
    sendBtn.disabled = false;
    clearBtn.disabled = false;
    userInput.focus();
  }
});

clearBtn.addEventListener("click", () => {
  startChat();
  userInput.focus();
});

startChat();