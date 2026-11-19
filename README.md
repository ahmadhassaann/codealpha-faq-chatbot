# FAQ Chatbot

This demo answers 12 FAQs about a fictional Python Basics course. Edit `faqs.mjs` to change the topics, question variants, or answers.

## Run

Requires Node.js 20 or newer. Run `node server.mjs`, then open http://127.0.0.1:3001. Set `PORT` to change the port. The chatbot matches messages in the browser and works offline after the local server starts.

Try “How do I hand in my homework?”, “Do I need any previous coding experience?”, or “How do I get my certificate?” An unrelated question such as “Will it rain tomorrow?” should prompt you to rephrase.

## Matching

`Intl.Segmenter` tokenizes questions after Unicode normalization. The matcher removes common words and maps common synonyms. It computes TF–IDF vectors and compares the question against the FAQ variants using cosine similarity. It asks for a clearer question when the score is low or the leading topics are too close.

See the [run report](REPORT.md) for screenshots and results.
