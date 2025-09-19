# YouTube Downloader Pro 🚀

A fast, modern YouTube video downloader with a beautiful UI, real-time progress tracking, and Docker containerization for always-on availability.

![YouTube Downloader Pro](https://img.shields.io/badge/YouTube-Downloader-red?style=for-the-badge&logo=youtube)
![Docker](https://img.shields.io/badge/Docker-Ready-blue?style=for-the-badge&logo=docker)
![Node.js](https://img.shields.io/badge/Node.js-22-green?style=for-the-badge&logo=node.js)

## ✨ Features

- **Modern UI/UX** - Beautiful, responsive design with animations and glassmorphism effects
- **Multiple Quality Options** - Download in various resolutions (144p to 4K)
- **Real-time Progress Tracking** - Live download progress with speed indicators
- **Docker Containerization** - Easy deployment and always-on availability
- **Cross-platform Support** - Works on Windows, macOS, and Linux
- **Socket.io Integration** - Real-time communication between client and server
- **Custom Download Paths** - Specify where to save your downloads
- **Health Monitoring** - Built-in health checks for reliability

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, Socket.io
- **Frontend**: Vanilla HTML/CSS/JavaScript with modern design
- **Video Processing**: ytdl-core, fluent-ffmpeg
- **Containerization**: Docker & Docker Compose
- **Package Manager**: pnpm (recommended)

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Docker** and **Docker Compose** ([Install Docker](https://docs.docker.com/get-docker/))
- **pnpm** (optional for local development) - `npm install -g pnpm`
- **Git** for cloning the repository

## 🚀 Quick Start with Docker (Recommended)

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd youtube-downloader-pro
```

### 2. Configure Download Path

Edit the `docker-compose.yml` file to set your username and download path:

```yaml
volumes:
  # Replace 'YourUsername' with your actual Windows username
  - "C:/Users/YourUsername/Downloads:/usr/src/app/downloads"
```

**For different operating systems:**

- **Windows**: `C:/Users/YourUsername/Downloads:/usr/src/app/downloads`
- **macOS**: `/Users/YourUsername/Downloads:/usr/src/app/downloads`
- **Linux**: `/home/YourUsername/Downloads:/usr/src/app/downloads`

### 3. Build and Run

```bash
# Build the Docker image
docker-compose build

# Start the application
docker-compose up -d
```

### 4. Access the Application

Open your browser and navigate to: **http://localhost:3000**

## 🔧 Manual Setup (Alternative)

If you prefer to run without Docker:

### 1. Install Dependencies

```bash
# Using pnpm (recommended)
pnpm install

# Or using npm
npm install
```

### 2. Install System Dependencies

**Ubuntu/Debian:**

```bash
sudo apt update
sudo apt install ffmpeg python3 build-essential
```

**macOS:**

```bash
brew install ffmpeg python3
```

**Windows:**

- Install [FFmpeg](https://ffmpeg.org/download.html)
- Install [Python 3](https://www.python.org/downloads/)
- Install [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/#build-tools-for-visual-studio-2022)

### 3. Run the Application

```bash
# Development mode
pnpm dev

# Production mode
pnpm start
```

## 📁 Project Structure

```
youtube-downloader-pro/
├── server.js              # Main server file
├── package.json           # Node.js dependencies
├── docker-compose.yml     # Docker Compose configuration
├── Dockerfile            # Docker image configuration
├── setup.bat             # Windows setup script
├── public/
│   └── index.html        # Frontend application
├── downloads/            # Default download directory
└── README.md            # This file
```

## 🐳 Docker Configuration Details

### Environment Variables

You can customize the application using environment variables in `docker-compose.yml`:

```yaml
environment:
  - NODE_ENV=production
  - PORT=3000
  - DOWNLOADS_PATH=/usr/src/app/downloads
```

### Volume Mounting Options

**Option 1: Direct Folder Mounting (Recommended)**

```yaml
volumes:
  - "C:/Users/YourUsername/Downloads:/usr/src/app/downloads"
```

**Option 2: Named Volume**

```yaml
volumes:
  - youtube_downloads:/usr/src/app/downloads

# Add this at the bottom of docker-compose.yml
volumes:
  youtube_downloads:
    driver: local
```

### Custom Port Configuration

To run on a different port (e.g., 8080):

```yaml
ports:
  - "8080:3000" # Host:Container
environment:
  - PORT=3000 # Keep container port as 3000
```

## 🔍 Health Monitoring

The application includes built-in health checks:

```bash
# Check application health
curl http://localhost:3000/health

# View container health status
docker-compose ps
```

## 📊 Docker Commands Reference

### Basic Operations

```bash
# Start the application
docker-compose up -d

# Stop the application
docker-compose down

# Restart the application
docker-compose restart

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f youtube-downloader
```

### Maintenance Commands

```bash
# Rebuild and restart
docker-compose up -d --build

# Remove everything (including volumes)
docker-compose down -v

# Update to latest image
docker-compose pull
docker-compose up -d
```

## 🔧 Troubleshooting

### Common Issues

**1. Permission Denied (Linux/macOS)**

```bash
# Fix download folder permissions
sudo chmod 755 /path/to/downloads
sudo chown $USER:$USER /path/to/downloads
```

**2. Port Already in Use**

```bash
# Find process using port 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Kill the process or change port in docker-compose.yml
```

**3. FFmpeg Not Found**

- Make sure FFmpeg is installed in your system
- For Docker, it's included automatically in the Alpine Linux image

**4. Download Failures**

- Check if the YouTube URL is valid
- Some videos may have restrictions
- Verify internet connection

### Log Analysis

```bash
# View detailed logs
docker-compose logs -f --tail=100

# Check container status
docker-compose ps

# Execute commands inside container
docker-compose exec youtube-downloader sh
```

## 🔐 Security Considerations

- The application runs on `0.0.0.0:3000` in the container but only exposes to localhost
- Helmet.js is used for basic security headers
- CORS is configured for cross-origin requests
- No authentication is implemented (add if needed for production)

## 🚀 Production Deployment

For production deployment:

1. **Use a reverse proxy** (nginx, Traefik)
2. **Add SSL/TLS certificates**
3. **Implement authentication** if needed
4. **Monitor logs and metrics**
5. **Set up automated backups**

### Example nginx configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [ytdl-core](https://github.com/fent/node-ytdl-core) - YouTube video downloader
- [Socket.io](https://socket.io/) - Real-time communication
- [Express.js](https://expressjs.com/) - Web framework
- [FFmpeg](https://ffmpeg.org/) - Video processing

## 📞 Support

If you encounter any issues:

1. Check the [Troubleshooting](#-troubleshooting) section
2. Look at existing [Issues](https://github.com/your-repo/issues)
3. Create a new issue with detailed information

---

**Made with ❤️ by Yasin Walum**

**⭐ Star this repository if you find it helpful!**
