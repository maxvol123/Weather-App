# Weather Explorer

TypeScript class for fetching weather data from OpenWeatherMap API with in-memory caching and request history.

## Features
- Get current weather by city name
- Parallel batch loading for multiple cities via `Promise.all`
- In-memory caching (no repeated API calls for same city)
- Request history tracking with cache hit/miss info
- Auto-handles geocoding (city name → coordinates) under the hood
- Full TypeScript types

## Stack
- TypeScript
- OpenWeatherMap API (https://openweathermap.org/api)
- Node.js

## Setup

```bash
npm install
```

Create `.env` file in the project root:

Get a free API key at https://openweathermap.org/api

Run:

```bash
npx ts-node app.ts
```

## Usage

```typescript
const explorer = new WeatherExplorer();

// Single city
const london = await explorer.getWeather("London");

// Multiple cities in parallel
const cities = await explorer.getMany(["London", "Paris", "Tokyo"]);

// 5 days forecast
const forecast = await explorer.getFiveDaysForecast("London")

// Check history
console.log(explorer.getHistory());

// Clear cache
explorer.clearCache();
```

## Concepts demonstrated

- TypeScript classes with private fields and methods
- Generic Map for type-safe caching
- Utility types (`Omit`) for parameter shaping
- Parallel async operations via Promise.all
- Two-step API flow (geocoding → weather)
- Early return pattern for null handling
- Environment variables for API keys

## Author
maxvol123