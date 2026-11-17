import { faqs } from './faqs.mjs';
import { matchQuestion } from './matcher.mjs';

const chat = document.querySelector('#chat');
const input = document.querySelector('#question');
const suggestions = document.querySelector('#suggestions');

function addMessage(text, speaker) {
  const message = document.createElement('p');
  message.className = 'message ' + speaker;
  message.textContent = text;
  chat.append(message);
}

function ask(question) {
  const text = question.trim();
  if (!text) return;
  addMessage(text, 'user');
  const result = matchQuestion(text);
  addMessage(result?.answer ?? 'I could not find a clear match. Try asking about one topic, such as course cost, Python setup, or the final project.', 'bot');
  chat.scrollTop = chat.scrollHeight;
}

for (const faq of [faqs[0], faqs[2], faqs[8]]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = faq.topic;
  button.addEventListener('click', () => ask(faq.questions[0]));
  suggestions.append(button);
}

document.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  ask(input.value);
  input.value = '';
  input.focus();
});
