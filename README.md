# Cantonese Match

An iPad-friendly picture-pair memory game. Choose animals or food and 4, 6 or 8 pairs. Tap a card to reveal a picture and its word in Hong Kong Cantonese. Matching cards stay face up. There is no timer, analytics, or player account in the game code.

From the repository root, serve the game over HTTP with `python3 -m http.server 8000`. It is a static site and has no build dependencies. It prefers the browser's available on-device Cantonese voice. Bundled fallback clips are synthesized from Jyutping using eSpeak NG, not recordings of the iPad voice.

The default voice uses the same female Cantonese selection as Number Quest. Players can explicitly choose bundled audio when their browser cannot provide it.
