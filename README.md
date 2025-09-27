# SpaceX Explorer

A React Native application built with Expo that allows users to explore SpaceX launches and mission details.

## Features

- 📱 Browse SpaceX launches with pagination
- 🔍 Search for specific missions
- 📍 View launch details including location and mission information
- 🗺️ Interactive maps for launch sites
- 📊 Mission statistics and details
- 🎨 Modern, intuitive user interface

## Screenshots

*Screenshots will be added once the app is fully functional*

## Prerequisites

Before running this project, make sure you have:

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development) or Android Studio (for Android development)

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/tripare-spacex-explorer.git
   cd tripare-spacex-explorer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npx expo start
   ```

## Usage

1. Open the Expo Go app on your mobile device
2. Scan the QR code displayed in your terminal or browser
3. Alternatively, press `i` for iOS simulator or `a` for Android emulator

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── CommonComponents.tsx
│   ├── LaunchCard.tsx
│   └── SearchBar.tsx
├── screens/            # Screen components
│   ├── LaunchListScreen.tsx
│   └── LaunchDetailsScreen.tsx
├── services/           # API and utility services
│   ├── locationService.ts
│   └── spacexApi.ts
├── types/              # TypeScript type definitions
│   └── spacex.ts
└── utils/              # Utility functions
    ├── errorBoundary.tsx
    └── index.ts
```

## Technologies Used

- **React Native** - Cross-platform mobile development
- **Expo** - Development platform and tools
- **TypeScript** - Type safety and better development experience
- **React Navigation** - Navigation between screens
- **Expo Location** - Location services for launch site mapping
- **SpaceX API** - Real-time launch data

## API

This app uses the [SpaceX REST API](https://github.com/r-spacex/SpaceX-API) to fetch launch data, mission details, and launch site information.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- SpaceX for providing the public API
- Expo team for the excellent development platform
- React Native community for the ecosystem

## Support

If you encounter any issues or have questions, please open an issue on GitHub.
