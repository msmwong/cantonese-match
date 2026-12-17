# Cantonese Match

An iPad-friendly picture-pair memory game. Choose animals, food, stationery, places, colours, or occupations and 4, 6 or 8 pairs. Tap a card to reveal a picture and its word in Hong Kong Cantonese. Matching cards stay face up. There is no timer, analytics, or player account in the game code.

Serve `dist/` over HTTP with `python3 -m http.server 8000 --directory dist`. It is a static site and has no build dependencies. It prefers the browser's available on-device Cantonese voice. Bundled fallback clips are synthesized using eSpeak NG, not recordings of the iPad voice.

The default voice uses the same female Cantonese selection as Number Quest. Players can explicitly choose bundled audio when their browser cannot provide it.
