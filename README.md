# BigQuery Release Notes Tracker & Broadcaster

A premium, interactive web application built with Python Flask and vanilla HTML, CSS, and JS that fetches, parses, and displays the official Google Cloud BigQuery Release notes. It also allows users to compose and edit a social post preview and tweet about specific updates on Twitter/X in one click.

## Features
- **Categorized Feed Grid**: Automatically splits release updates by category (Features, Announcements, Issues, Changes, Deprecations) instead of grouping everything under a single day's date.
- **Advanced Real-Time Filtering**: Live keyword search indexing and category pill tags for instant results.
- **Dashboard Stats**: Real-time stats counting the number of features, announcements, and issues loaded.
- **Premium Dark Aesthetics**: Styled with a dark glassmorphism theme (`#0b0f19`), vertical color-coded side indicators, and subtle glowing backdrops.
- **X/Twitter Composer Modal**: Select any update to tweet. Preview it in an authentic X-like post card, modify it, view character counts dynamically (properly calculating any URL as 23 characters), and click to tweet.
- **Direct Update Anchors**: Copy specific update documentation links instantly to the clipboard.

## File Structure
- `bq-releases-notes/app.py`: Backend Flask app containing the RSS XML fetch & BeautifulSoup parsing logic.
- `bq-releases-notes/templates/index.html`: Responsive Dashboard UI with SVG icons, widgets, and the tweet modal composer.
- `bq-releases-notes/static/css/style.css`: Stylesheet with responsive variables, typography, glow overlays, animations, and modal overlays.
- `bq-releases-notes/static/js/app.js`: Script for AJAX API fetching, real-time filters, stats generation, modal controls, and tweet character limits.
- `bq-releases-notes/requirements.txt`: Python dependencies (`Flask`, `requests`, `beautifulsoup4`).
- `.gitignore`: Configured to ignore virtual environments, cache files, and OS directories.

## Getting Started

### 1. Set Up the Environment
Make sure the virtual environment `venv` is configured, or set up a new one:
```bash
python -m venv venv
```

Activate the environment:
- **Windows (PowerShell):** `.\venv\Scripts\Activate.ps1`
- **Windows (Command Prompt):** `.\venv\Scripts\activate.bat`
- **Linux/macOS:** `source venv/bin/activate`

### 2. Install Dependencies
```bash
pip install -r bq-releases-notes/requirements.txt
```

### 3. Run the Server
```bash
python bq-releases-notes/app.py
```
Open **[http://127.0.0.1:5000](http://127.0.0.1:5000)** in your browser.
