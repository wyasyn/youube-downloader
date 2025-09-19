require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const http = require("http");
const socketIo = require("socket.io");
const fs = require("fs");
const path = require("path");
const ytdl = require("ytdl-core");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Ensure downloads directory exists
const downloadsDir =
  process.env.DOWNLOADS_PATH || path.join(__dirname, "downloads");
if (!fs.existsSync(downloadsDir)) {
  fs.mkdirSync(downloadsDir, { recursive: true });
}

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Get video info endpoint
app.post("/api/video-info", async (req, res) => {
  try {
    const { url } = req.body;

    if (!ytdl.validateURL(url)) {
      return res.status(400).json({ error: "Invalid YouTube URL" });
    }

    const info = await ytdl.getInfo(url);
    const formats = info.formats
      .filter((format) => format.hasVideo && format.hasAudio)
      .map((format) => ({
        itag: format.itag,
        quality: format.qualityLabel,
        container: format.container,
        size: format.contentLength
          ? `${(format.contentLength / 1024 / 1024).toFixed(1)} MB`
          : "Unknown",
      }))
      .sort((a, b) => {
        const qualityOrder = {
          "144p": 1,
          "240p": 2,
          "360p": 3,
          "480p": 4,
          "720p": 5,
          "1080p": 6,
          "1440p": 7,
          "2160p": 8,
        };
        return (qualityOrder[b.quality] || 0) - (qualityOrder[a.quality] || 0);
      });

    res.json({
      title: info.videoDetails.title,
      thumbnail: info.videoDetails.thumbnails[0]?.url,
      duration: info.videoDetails.lengthSeconds,
      formats: formats,
    });
  } catch (error) {
    console.error("Error fetching video info:", error);
    res.status(500).json({ error: "Failed to fetch video information" });
  }
});

// Download video endpoint
app.post("/api/download", async (req, res) => {
  try {
    const { url, quality, outputPath = downloadsDir } = req.body;
    const socketId = req.headers["socket-id"];

    if (!ytdl.validateURL(url)) {
      return res.status(400).json({ error: "Invalid YouTube URL" });
    }

    const info = await ytdl.getInfo(url);
    const title = info.videoDetails.title.replace(/[<>:"/\\|?*]/g, "-");
    const format = info.formats.find((f) => f.itag == quality);

    if (!format) {
      return res.status(400).json({ error: "Quality not available" });
    }

    const filename = `${title}.${format.container}`;
    const filepath = path.join(outputPath, filename);

    // Ensure output directory exists
    if (!fs.existsSync(outputPath)) {
      fs.mkdirSync(outputPath, { recursive: true });
    }

    const downloadStream = ytdl(url, { quality: quality });
    const writeStream = fs.createWriteStream(filepath);

    let downloadedBytes = 0;
    const totalBytes = parseInt(format.contentLength) || 0;

    downloadStream.on("progress", (chunkLength, downloaded, total) => {
      downloadedBytes = downloaded;
      const progress =
        totalBytes > 0 ? Math.floor((downloaded / total) * 100) : 0;

      if (socketId) {
        io.to(socketId).emit("progress", {
          progress,
          downloaded: `${(downloaded / 1024 / 1024).toFixed(1)} MB`,
          total: `${(total / 1024 / 1024).toFixed(1)} MB`,
          speed: `${((chunkLength / 1024 / 1024) * 2).toFixed(1)} MB/s`,
        });
      }
    });

    downloadStream.pipe(writeStream);

    downloadStream.on("error", (error) => {
      console.error("Download error:", error);
      if (socketId) {
        io.to(socketId).emit("error", { message: "Download failed" });
      }
      fs.unlink(filepath, () => {}); // Clean up partial file
    });

    writeStream.on("finish", () => {
      if (socketId) {
        io.to(socketId).emit("complete", {
          filename,
          filepath,
          size: `${(downloadedBytes / 1024 / 1024).toFixed(1)} MB`,
        });
      }
    });

    res.json({
      message: "Download started",
      filename,
      downloadId: Date.now().toString(),
    });
  } catch (error) {
    console.error("Download error:", error);
    res.status(500).json({ error: "Download failed" });
  }
});

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
