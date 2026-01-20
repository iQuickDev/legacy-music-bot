# 🎵 Legacy Music Bot

A powerful Discord music bot built with Discord.js v14 that supports YouTube playback, file attachments, and playlist management.

## ✨ Features

- 🎵 Play music from YouTube URLs
- 📁 Support for audio file attachments (MP3, WAV, OGG, M4A, FLAC)
- 📋 Playlist support from YouTube
- 🔊 Volume control (0-100%)
- ⏸️ Pause/Resume functionality
- ⏭️ Skip songs
- 🔀 Shuffle queue
- 📊 Beautiful embeds
- ⚙️ Configurable settings
- 🐳 Docker support

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ (recommended: Node.js 22)
- Discord Bot Token
- Docker (optional, for containerized deployment)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd legacy-music
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   - Copy `.env` file and add your Discord bot token:
   ```env
   DISCORD_TOKEN=your_bot_token_here
   CLIENT_ID=your_client_id_here
   ```

4. **Run the bot**
   ```bash
   npm start
   ```

### Docker Deployment

1. **Build and run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

2. **Or build manually**
   ```bash
   docker build -t legacy-music-bot .
   docker run -d --name legacy-music-bot --env-file .env legacy-music-bot
   ```

## 🎮 Commands

| Command | Description |
|---------|-------------|
| `!play <url/attachment>` | Play music from YouTube or file |
| `!pause` | Pause the current song |
| `!resume` | Resume the paused song |
| `!skip` | Skip the current song |
| `!stop` | Stop music and clear queue |
| `!volume <0-100>` | Set or check volume |
| `!queue` | Show the current queue |
| `!shuffle` | Shuffle the queue |
| `!clear` | Clear the queue |
| `!config` | View/modify bot settings |
| `!help` | Show all commands |

## ⚙️ Configuration

The bot uses `config/config.json` for settings:

```json
{
  "prefix": "!",
  "defaultVolume": 50,
  "maxVolume": 100,
  "embedColor": "#FF6B6B",
  "maxQueueSize": 100,
  "leaveOnEmpty": true,
  "leaveOnEmptyDelay": 300000,
  "supportedFormats": [".mp3", ".wav", ".ogg", ".m4a", ".flac"]
}
```

You can modify these settings using the `!config` command (requires Administrator permissions).

## 🎵 Supported Formats

- **YouTube**: Direct video URLs and playlist URLs
- **Audio Files**: MP3, WAV, OGG, M4A, FLAC (via Discord attachments)

## 🔧 Development

```bash
# Run in development mode with auto-restart
npm run dev
```

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 🆘 Support

If you encounter any issues:

1. Check that your bot has the necessary permissions
2. Ensure you're in a voice channel when using music commands
3. Verify your Discord token is correct
4. Check the console for error messages

## 🎯 Roadmap

- [ ] Spotify support
- [ ] Loop/repeat functionality
- [ ] Search functionality
- [ ] Web dashboard
- [ ] Database integration for user preferences