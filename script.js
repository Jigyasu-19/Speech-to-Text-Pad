const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
  alert("Speech Recognition not supported. Please use Google Chrome.");
}

const recognition = new SpeechRecognition();
recognition.continuous = true;
recognition.interimResults = true;
recognition.lang = "en-US";

const startBtn = document.querySelector("#start-btn");
const stopBtn = document.querySelector("#stop-btn");
const saveBtn = document.querySelector("#save-btn");
const textbox = document.querySelector("#textbox");
const notesList = document.querySelector("#notes-list");
const status = document.querySelector("#status");
const noteCount = document.querySelector("#note-count");

let savedNotesCount = 0;
let isRecognizing = false;

function loadNotes() {
  const notes = JSON.parse(localStorage.getItem("voiceNotes")) || [];

  if (notes.length === 0) {
    notesList.innerHTML = '<li class="empty-state">No saved notes yet</li>';
    savedNotesCount = 0;
  } else {
    notesList.innerHTML = "";
    notes.forEach((note) => {
      createNoteElement(note.text, note.id);
    });
    savedNotesCount = notes.length;
  }

  noteCount.textContent = savedNotesCount;
}

function createNoteElement(text, id) {
  const li = document.createElement("li");
  li.setAttribute("data-id", id);

  const textSpan = document.createElement("span");
  textSpan.textContent = text;
  textSpan.style.flex = "1";

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "✕";
  deleteBtn.className = "delete-btn";
  deleteBtn.onclick = () => deleteNote(id);

  li.appendChild(textSpan);
  li.appendChild(deleteBtn);
  notesList.insertBefore(li, notesList.firstChild);
}

function saveNoteToStorage(text) {
  const notes = JSON.parse(localStorage.getItem("voiceNotes")) || [];
  const newNote = {
    id: Date.now().toString(),
    text: text,
    timestamp: new Date().toISOString(),
  };

  notes.unshift(newNote);
  localStorage.setItem("voiceNotes", JSON.stringify(notes));

  return newNote;
}

function deleteNote(id) {
  const notes = JSON.parse(localStorage.getItem("voiceNotes")) || [];
  const updatedNotes = notes.filter((note) => note.id !== id);

  localStorage.setItem("voiceNotes", JSON.stringify(updatedNotes));

  const noteElement = document.querySelector(`li[data-id="${id}"]`);
  if (noteElement) {
    noteElement.remove();
  }

  savedNotesCount--;
  noteCount.textContent = savedNotesCount;

  if (savedNotesCount === 0) {
    notesList.innerHTML = '<li class="empty-state">No saved notes yet</li>';
  }
}

recognition.addEventListener("result", (event) => {
  let transcript = "";

  for (let i = event.resultIndex; i < event.results.length; i++) {
    transcript += event.results[i][0].transcript;
  }

  textbox.value = transcript;
});

recognition.addEventListener("start", () => {
  console.log("Recognition started");
  isRecognizing = true;
  status.innerHTML = '<span class="mic-icon"></span> Listening...';
  startBtn.disabled = true;
  stopBtn.disabled = false;
});

recognition.addEventListener("end", () => {
  console.log("Recognition ended");
  isRecognizing = false;
  status.textContent = "";
  startBtn.disabled = false;
  stopBtn.disabled = true;
});

recognition.addEventListener("error", (event) => {
  console.error("Speech recognition error:", event.error);
  isRecognizing = false;

  let errorMessage = "";
  switch (event.error) {
    case "not-allowed":
      errorMessage = "⚠️ Microphone permission denied";
      break;
    case "no-speech":
      errorMessage = "No speech detected";
      break;
    case "network":
      errorMessage = "Network error - check connection";
      break;
    default:
      errorMessage = `Error: ${event.error}`;
  }

  status.textContent = errorMessage;
  status.style.color = "#f5576c";
  status.style.background = "rgba(245, 87, 108, 0.1)";
  status.style.borderColor = "rgba(245, 87, 108, 0.2)";
  startBtn.disabled = false;
  stopBtn.disabled = true;
});

startBtn.addEventListener("click", () => {
  try {
    if (!isRecognizing) {
      recognition.start();
    }
  } catch (error) {
    console.error("Failed to start:", error);
    alert("Failed to start. Use HTTPS or localhost.");
  }
});

stopBtn.addEventListener("click", () => {
  try {
    if (isRecognizing) {
      recognition.stop();
    }
  } catch (error) {
    console.error("Failed to stop:", error);
  }
});

saveBtn.addEventListener("click", () => {
  const text = textbox.value.trim();
  if (!text) {
    alert("Please add some text before saving.");
    return;
  }

  const emptyState = notesList.querySelector(".empty-state");
  if (emptyState) {
    emptyState.remove();
  }

  const newNote = saveNoteToStorage(text);

  createNoteElement(newNote.text, newNote.id);

  savedNotesCount++;
  noteCount.textContent = savedNotesCount;

  textbox.value = "";
});

window.addEventListener("DOMContentLoaded", loadNotes);
