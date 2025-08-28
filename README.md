# 🌲 Merry the Little Seed - Interactive Children's Story Book

An interactive digital children's book about Merry, a gentle Giant Sequoia tree, featuring AI-generated illustrations and a character consistency system.

## 🌟 Features

- **Interactive Story**: 22-page children's story with navigation
- **AI-Generated Illustrations**: Multiple AI services for image generation
- **Character Consistency**: Advanced system ensuring Merry looks consistent throughout the story
- **Character Growth Stages**: Visual representation of Merry's growth from seed to ancient giant
- **Safari Compatible**: Optimized for macOS Safari browser
- **Download Options**: Save individual images or entire story
- **Multiple AI Services**:
  - Qwen Local (Free, Primary)
  - Google Imagen (Paid, Backup)
  - Qwen Cloud (Paid)
  - Placeholder fallback

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- Python 3.8+
- macOS with Safari (recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone git@github.com:chennanli/kids_story_book.git
   cd kids_story_book
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Set up Python virtual environment**
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   pip install --upgrade pip
   pip install torch torchvision torchaudio
   pip install diffusers transformers accelerate safetensors
   pip install flask flask-cors
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env file and add your API keys
   ```

5. **Start the development servers**

   **Terminal 1 - Frontend:**
   ```bash
   npm run dev
   ```

   **Terminal 2 - Python Backend:**
   ```bash
   source .venv/bin/activate
   python test_server.py  # For testing while Qwen model downloads
   # OR
   python image_server.py  # For full Qwen model (after download)
   ```

6. **Open in Safari**
   ```
   http://localhost:5173/
   ```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Google Gemini API Key (Required for Google Imagen)
API_KEY=your_google_gemini_api_key_here

# Alibaba Cloud API Key (Optional, for Qwen Cloud)
ALIBABA_API_KEY=your_alibaba_api_key_here

# Local server configuration
QWEN_SERVER_URL=http://127.0.0.1:5000
```

### Getting API Keys

1. **Google Gemini API**: Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. **Alibaba Cloud**: Visit [DashScope Console](https://dashscope.console.aliyun.com/)

## 🎨 Character Consistency System

The app features an advanced character consistency system that ensures Merry appears consistent throughout the story:

### Character Growth Stages
- **Pages 1**: Ancient Giant (mature Merry)
- **Pages 2-8**: Seed (tiny sequoia seed)
- **Pages 9-10**: Sprout (small green shoot)
- **Pages 11-12**: Sapling (young tree)
- **Pages 13-15**: Young Tree (growing sequoia)
- **Pages 16-18**: Mature Tree (full-grown sequoia)
- **Pages 19-22**: Ancient Giant (massive ancient tree)

### Consistency Features
- **Unified Character Profile**: Merry as a gentle, feminine Giant Sequoia
- **Physical Consistency**: Reddish-brown bark, bright green needles
- **Environmental Consistency**: California Sierra Nevada forest setting
- **Style Lock**: Consistent children's book illustration style
- **Technical Parameters**: Fixed seeds and style references

## 🖥️ Browser Compatibility

**Primary Support:**
- macOS Safari (Latest)
- Safari iOS (Latest)

**Secondary Support:**
- Chrome (Latest)
- Firefox (Latest)
- Edge (Latest)

*Note: The app is specifically optimized for Safari due to its unique JavaScript handling.*

## 📁 Project Structure

```
kids_story_book/
├── index.html              # Main HTML file
├── index.tsx               # Main TypeScript/React file
├── index.css               # Styling
├── image_server.py         # Qwen AI image generation server
├── test_server.py          # Test image server (while models download)
├── .env                    # Environment variables (not in git)
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
├── images/                 # Generated images (not in git)
└── .venv/                  # Python virtual environment (not in git)
```

## 🧪 Testing

### Safari Compatibility Test
Visit `http://localhost:5173/safari_test.html` for Safari-specific testing.

### API Testing
```bash
curl -X POST http://127.0.0.1:5000/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "test", "page_number": 1}'
```

## 🚨 Troubleshooting

### Common Issues

1. **Images not displaying in Safari**
   - Ensure you're using the Safari-compatible version
   - Check browser console for JavaScript errors
   - Verify API server is running on port 5000

2. **API Connection Failed**
   - Check if Python server is running: `python test_server.py`
   - Verify port 5000 is not blocked
   - Check CORS settings

3. **Environment Variables Not Loading**
   - Ensure `.env` file exists in root directory
   - Check `.env` file format (no spaces around `=`)
   - Restart development server after changing `.env`

## 📝 Development Notes

- **Safari Compatibility**: Uses XMLHttpRequest instead of fetch API
- **Character Consistency**: Advanced prompt engineering for visual consistency
- **Fallback System**: Multiple AI services with automatic fallback
- **Test Mode**: Simple geometric illustrations while AI models download

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test in Safari
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **Qwen Team** for the image generation models
- **Google** for Gemini API
- **Alibaba Cloud** for DashScope services
- **General Grant Tree** (National Christmas Tree) for character inspiration
