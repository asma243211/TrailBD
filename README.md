# TrailBD - Bangladesh Trekking Website

> **Explore the hills. Follow the trail. Stay prepared.**

A complete, functional, and responsive trekking website for Bangladesh built with vanilla HTML, CSS, and JavaScript. Discover trekking destinations, view interactive maps with live GPS tracking, and check weather forecasts - all without any paid APIs or backend.

## Features

- **Trail Discovery**: Browse 15+ verified trekking destinations across Bangladesh (Bandarban, Rangamati, Khagrachari, Sylhet, Moulvibazar)
- **Interactive Map**: Leaflet.js + OpenStreetMap with trail routes, landmarks, and custom markers
- **Live GPS Tracking**: Real-time location tracking using browser Geolocation API with `watchPosition()`
- **Trail Progress**: Approximate progress calculation along selected trails
- **Weather Forecasts**: Current conditions, hourly (24h), and 7-day forecasts via Open-Meteo (no API key)
- **Weather Advisory**: Dynamic trail condition warnings based on weather data
- **Search & Filters**: Filter by region, difficulty, distance, and best season
- **Favorites**: Save trails locally with localStorage persistence
- **Dark Mode**: Full dark/light theme support with system preference detection
- **Offline-Friendly**: Trail data stored locally; graceful degradation when APIs fail
- **Responsive**: Works on desktop, tablet, and mobile (360px+)
- **GitHub Pages Ready**: Static site, no build process, relative paths only

## Tech Stack

- **HTML5** - Semantic markup with accessibility features
- **CSS3** - Custom properties, Grid/Flexbox, fluid typography, smooth animations
- **Vanilla JavaScript (ES6+)** - Modular IIFE pattern, no frameworks
- **Leaflet.js 1.9.4** - Interactive maps via CDN
- **OpenStreetMap** - Free map tiles
- **Open-Meteo** - Free weather API (no key required)
- **Browser Geolocation API** - Live GPS tracking

## Project Structure

```
trailbd/
├── index.html          # Main HTML file
├── README.md           # This file
├── .gitignore          # Git ignore rules
├── .nojekyll           # Disables Jekyll on GitHub Pages
├── css/
│   ├── style.css       # Main stylesheet
│   └── responsive.css  # Responsive breakpoints
├── js/
│   ├── app.js          # Main application entry point
│   ├── map.js          # Leaflet map management
│   ├── gps.js          # GPS tracking (watchPosition)
│   ├── weather.js      # Open-Meteo weather integration
│   ├── trails.js       # Trail data management
│   ├── filters.js      # Search & filter logic
│   ├── storage.js      # localStorage utilities
│   └── ui.js           # UI rendering & components
├── data/
│   └── trails.json     # Trail dataset (15 destinations)
└── assets/
    ├── images/
    └── icons/
        └── favicon.svg
```

## Trail Dataset

The `data/trails.json` contains 17 trekking destinations with:

- **Keokradong** (Bandarban) - 8.4 km, Moderate
- **Tazing Dong** (Bandarban) - 12.5 km, Hard
- **Boga Lake** (Bandarban) - 6.2 km, Moderate
- **Nafakhum Waterfall** (Bandarban) - 5.8 km, Moderate
- **Amiakhum Waterfall** (Bandarban) - 9.5 km, Hard
- **Nilgiri** (Bandarban) - 2.5 km, Easy
- **Sajek Valley** (Rangamati) - 4.0 km, Easy
- **Alutila Cave** (Khagrachari) - 1.5 km, Easy
- **Mayung Kopal** (Khagrachari) - 4.0 km, Moderate
- **Risang Waterfall** (Khagrachari) - 4.5 km, Moderate
- **Debotakhum** (Bandarban) - 11.0 km, Hard
- **Chimbuk Hill** (Bandarban) - 3.0 km, Easy
- **Andharmanik Waterfall** (Bandarban) - 4.5 km, Moderate
- **Ham Ham Waterfall** (Moulvibazar) - 7.0 km, Moderate
- **Madhabkunda Waterfall** (Moulvibazar) - 1.2 km, Easy
- **Lawachara National Park** (Moulvibazar) - 5.5 km, Easy
- **Sylhet Hills Trail** (Sylhet) - 3.5 km, Easy

Each trail includes: coordinates, difficulty, distance, estimated time, elevation, description, best season, landmarks, and weather location.

## Local Development

### Option 1: VS Code Live Server (Recommended)

1. Open the `trailbd` folder in VS Code
2. Install "Live Server" extension
3. Right-click `index.html` → "Open with Live Server"
4. Site runs at `http://127.0.0.1:5500`

### Option 2: Python HTTP Server

```bash
cd trailbd
python -m http.server 8000
# Open http://localhost:8000
```

### Option 3: Node.js http-server

```bash
npx http-server trailbd -p 8000
```

**Important**: Always serve via HTTP(S), not `file://` protocol. Geolocation and fetch APIs require secure context.

## GitHub Pages Deployment

1. Create a new GitHub repository
2. Push the `trailbd` folder contents to the repository root:

```bash
cd trailbd
git init
git add .
git commit -m "Initial TrailBD website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

3. Go to Settings → Pages
4. Source: "Deploy from a branch"
5. Branch: `main` / `(root)`
6. Save
7. Site will be live at `https://YOUR_USERNAME.github.io/YOUR_REPO/`

The `.nojekyll` file ensures GitHub Pages doesn't process with Jekyll.

## API Attribution

- **Map Data**: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- **Map Library**: [Leaflet.js](https://leafletjs.com/) (BSD-2-Clause)
- **Weather Data**: [Open-Meteo](https://open-meteo.com/) (CC-BY 4.0)
- **Images**: [Unsplash](https://unsplash.com/) (Unsplash License)

## Limitations

- **GPS Accuracy**: Consumer GPS accuracy is typically ±5-50m. Do not rely solely on GPS for navigation.
- **Trail Routes**: Coordinates are approximate. Most trails show destination markers + key landmarks rather than precise GPS tracks.
- **Weather Forecasts**: Open-Meteo provides forecast data only. Conditions change rapidly in mountains.
- **No Offline Maps**: Map tiles require internet. Trail data and cached weather work offline.
- **No Emergency Features**: This is a planning aid. Always carry emergency contacts and inform others of your plans.
- **Browser Support**: Requires modern browser with Geolocation API and fetch support.

## Disclaimer

> TrailBD is a planning and navigation aid. GPS accuracy, weather forecasts, and trail information can change. Always follow local authorities, guides, and current trail conditions. This website does not guarantee trail safety or accessibility.

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+
- Mobile browsers with Geolocation support

## License

MIT License - Free for personal and commercial use.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

Built with ❤️ for trekkers exploring Bangladesh's beautiful hills.