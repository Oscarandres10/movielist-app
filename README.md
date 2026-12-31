# 🎬 MovieList App

A mobile application for tracking movies you've watched, built with Ionic Framework and JavaScript.

## 📋 Description

**MovieList** allows users to register and manage movies they have watched. It integrates an AI sentiment analysis API to evaluate user comments before registering a movie, and displays user distribution on an interactive world map.

![MovieList App screenshot](Movielist-app-screenshot.jpg)

## ✨ Features

- 📝 **Register / Login / Logout** with JWT token authentication
- 🎥 **Add movies** with category, name, and watch date
- 🤖 **AI Sentiment Analysis** — comments are evaluated before saving (only neutral or positive allowed)
- 📋 **Movie list** with category emoji icons
- 🗑️ **Delete movies** from the list
- 📅 **Date filters** — last week, last month, or all
- 📊 **Statistics** — movies by category and age rating percentages
- 🗺️ **World map** — shows top 10 countries with registered users
- 💾 **LocalStorage** — session persists after closing the browser

## 🛠️ Technologies

- Ionic Framework
- JavaScript (ES6+)
- REST API consumption
- JWT Authentication
- LocalStorage
- AI Sentiment Analysis API
- Interactive Maps (Leaflet)

## 📱 Requirements

- Android device or emulator
- The app is generated as an **APK** for Android

## 🚀 How to Run

1. Clone the repository:
```bash
git clone https://github.com/Oscarandres10/movielist-app
```
2. Install dependencies:
```bash
npm install
```
3. Run in browser:
```bash
ionic serve
```
4. Or build APK for Android:
```bash
ionic build
npx cap add android
npx cap open android
```

## 🤖 AI Integration

When adding a movie, the user writes a brief comment. This comment is sent to a sentiment analysis AI provided by the course API. The result is categorized as:

- ✅ **Positive** → Movie is registered
- ✅ **Neutral** → Movie is registered  
- ❌ **Negative** → Movie is NOT registered, user is informed

## 📚 Academic Context

Built as a mandatory project for **Taller de Desarrollo Mobile y GenAI** at Universidad ORT Uruguay.

- **Career:** Analista Programador
- **Academic average at the time:** 96%
