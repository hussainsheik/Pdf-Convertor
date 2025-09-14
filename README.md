# PDF Converter

A beautiful, modern web application for PDF processing with compression, splitting, and merging capabilities.

## Features

### 🗜️ PDF Compression
- Reduce PDF file size while maintaining quality
- Three compression levels: Low, Medium, High
- Real-time size reduction feedback

### ✂️ PDF Splitting
- Extract specific pages or page ranges
- Split PDF into equal-sized files
- Flexible page range input (e.g., "1-5, 8-10, 15")

### 🔗 PDF Merging
- Combine multiple PDF files into one
- Drag and drop reordering
- Preview file list before merging

### 🎨 Beautiful UI/UX
- Modern gradient design
- Smooth animations and transitions
- Responsive design for all devices
- Drag and drop file upload
- Real-time progress indicators
- Keyboard shortcuts (Ctrl+1, Ctrl+2, Ctrl+3)

## Getting Started

### Prerequisites
- A modern web browser
- Node.js (optional, for local server)

### Installation & Usage

#### Option 1: Direct Browser Access
1. Simply open `index.html` in your web browser
2. The application will work directly from the file system

#### Option 2: Local Server (Recommended)
1. If you have Node.js installed:
   ```bash
   node server.js
   ```
2. Open your browser and go to `http://localhost:3000`

#### Option 3: Python Server (Alternative)
If you have Python installed:
```bash
# Python 3
python -m http.server 3000

# Python 2
python -m SimpleHTTPServer 3000
```

## How to Use

### Compress PDF
1. Click on the "Compress" tab
2. Drag and drop your PDF file or click "Browse Files"
3. Select compression level (Low/Medium/High)
4. Click "Compress PDF"
5. Download the compressed file

### Split PDF
1. Click on the "Split" tab
2. Upload your PDF file
3. Choose split method:
   - **Extract Pages**: Specify page ranges (e.g., "1-3, 5, 7-9")
   - **Split Every N Pages**: Enter number of pages per file
4. Click "Split PDF"
5. Download individual files

### Merge PDFs
1. Click on the "Merge" tab
2. Upload multiple PDF files
3. Reorder files using up/down arrows if needed
4. Remove unwanted files with the X button
5. Click "Merge PDFs"
6. Download the merged file

## Technical Details

### Technologies Used
- **PDF-lib**: Client-side PDF processing library
- **HTML5**: Modern web standards
- **CSS3**: Advanced styling with gradients and animations
- **Vanilla JavaScript**: No framework dependencies
- **Font Awesome**: Beautiful icons
- **Google Fonts**: Inter font family

### Browser Compatibility
- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge

### File Limitations
- Maximum file size: 100MB per file
- Supported format: PDF only
- Processing is done entirely in the browser (no server upload)

## Security & Privacy

- **100% Client-Side Processing**: All PDF operations happen in your browser
- **No File Upload**: Files never leave your device
- **No Data Collection**: No tracking or analytics
- **Offline Capable**: Works without internet (after initial load)

## Keyboard Shortcuts

- `Ctrl+1` (or `Cmd+1`): Switch to Compress tab
- `Ctrl+2` (or `Cmd+2`): Switch to Split tab
- `Ctrl+3` (or `Cmd+3`): Switch to Merge tab

## Troubleshooting

### Common Issues

1. **"PDF processing failed"**
   - Ensure the file is a valid PDF
   - Check if the file is password-protected
   - Try with a smaller file

2. **Slow performance**
   - Large files may take longer to process
   - Consider using a faster device or browser
   - Close other browser tabs to free up memory

3. **Download not working**
   - Check browser download settings
   - Ensure pop-ups are allowed
   - Try a different browser

## Development

### Project Structure
```
pdf-converter/
├── index.html          # Main HTML file
├── styles.css          # All CSS styles
├── script.js           # Main JavaScript functionality
├── server.js           # Optional Node.js server
├── package.json        # Project configuration
└── README.md           # This file
```

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- PDF-lib library for PDF processing capabilities
- Font Awesome for beautiful icons
- Google Fonts for typography
- Modern CSS techniques for stunning visuals

---

**Enjoy using PDF Converter! 🚀**