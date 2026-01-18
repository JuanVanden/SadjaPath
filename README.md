# SadjaPath

SadjaPath is a prototype application designed to teach classical Indian music in an engaging and interactive way, inspired by the style of Duolingo. The app provides a variety of lessons, practice exercises, and user progress tracking to enhance the learning experience.

## Features

- **Interactive Lessons**: Explore a range of lessons that introduce users to classical Indian music concepts.
- **Progress Tracking**: Visual indicators to show user progress through lessons.
- **Audio Playback**: Integrated audio player to listen to music examples related to lessons.
- **User Profiles**: Personalized profiles to track learning progress and achievements.

## Project Structure

```
sadja-path
├── src
│   ├── App.jsx
│   ├── main.jsx
│   ├── components
│   │   ├── Header.jsx
│   │   ├── LessonCard.jsx
│   │   ├── ProgressBar.jsx
│   │   └── AudioPlayer.jsx
│   ├── pages
│   │   ├── Home.jsx
│   │   ├── Lessons.jsx
│   │   ├── Practice.jsx
│   │   └── Profile.jsx
│   ├── hooks
│   │   └── useAudio.js
│   ├── utils
│   │   └── helpers.js
│   ├── styles
│   │   └── index.css
│   └── data
│       └── lessons.json
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Getting Started

To get started with the SadjaPath application, follow these steps:

1. **Clone the Repository**:
   ```
   git clone <repository-url>
   cd sadja-path
   ```

2. **Install Dependencies**:
   ```
   npm install
   ```

3. **Run the Application**:
   ```
   npm run dev
   ```

4. **Open in Browser**:
   Navigate to `http://localhost:3000` to view the application.

## Contributing

Contributions are welcome! If you have suggestions for improvements or new features, please open an issue or submit a pull request.

## License

This project is licensed under the MIT License. See the LICENSE file for details.