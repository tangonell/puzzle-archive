![Logo](assets/icon.svg)

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Made in Ukraine](https://img.shields.io/badge/Made%20in-Ukraine-FFD700.svg?labelColor=0057B7)

# Puzzle Archive

A lightweight browser extension to fetch historical puzzles.

## Disclaimer
This project is intended for educational purposes only.
It is not affiliated with or endorsed by The New York Times.
Wordle, Connections and other referenced titles are trademarks of The New York Times Company.

## Supported games
- **Wordle**
  - `2021-06-19` to present
  - `svc/wordle/v2/YYYY-MM-DD.json`
- **Connections**
  - `2023-06-12` to present
  - `svc/connections/v2/YYYY-MM-DD.json`

## What it does
- Fetch puzzles by date

## What it doesn't do
- Provide spoilers
- Circumvent server-side auth
- Give free robux

## How it works
- The NYT serves all Wordle puzzles -
  past (starting from `2021-06-19`), present and future (puzzles are published in advance) -
  at `https://www.nytimes.com/svc/wordle/v2/YYYY-MM-DD.json`.
- The endpoint is unauthenticated and can be accessed by anyone.
- This extension uses `declarativeNetRequest`'s dynamic rules to redirect `YYYY-MM-DD.json` requests to the date
  selected in the popup.

## Known issues
- Logging in might be required to preserve game state for previous puzzles.
- Firefox's native date picker clips behind the popup window (wontfix, should be fixed by Mozilla).

## License
This project is licensed under the [MIT License](LICENSE.md).