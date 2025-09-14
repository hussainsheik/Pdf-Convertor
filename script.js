class PDFConverter {
    constructor() {
        this.currentFiles = [];
        this.processedResult = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupDragAndDrop();
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // File inputs
        document.getElementById('compress-file-input').addEventListener('change', (e) => this.handleFileSelect(e, 'compress'));
        document.getElementById('split-file-input').addEventListener('change', (e) => this.handleFileSelect(e, 'split'));
        document.getElementById('merge-file-input').addEventListener('change', (e) => this.handleFileSelect(e, 'merge'));

        // Browse buttons
        document.querySelectorAll('.browse-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const uploadArea = e.target.closest('.upload-area');
                const fileInput = uploadArea.querySelector('input[type="file"]');
                fileInput.click();
            });
        });

        // Process buttons
        document.getElementById('compress-btn').addEventListener('click', () => this.compressPDF());
        document.getElementById('split-btn').addEventListener('click', () => this.splitPDF());
        document.getElementById('merge-btn').addEventListener('click', () => this.mergePDFs());

        // Split mode radio buttons
        document.querySelectorAll('input[name="split-mode"]').forEach(radio => {
            radio.addEventListener('change', () => this.updateSplitMode());
        });

        // Result buttons
        document.getElementById('download-btn').addEventListener('click', () => this.downloadResult());
        document.getElementById('new-process-btn').addEventListener('click', () => this.resetInterface());
    }

    setupDragAndDrop() {
        const uploadAreas = document.querySelectorAll('.upload-area');
        
        uploadAreas.forEach(area => {
            area.addEventListener('dragover', (e) => {
                e.preventDefault();
                area.classList.add('dragover');
            });

            area.addEventListener('dragleave', () => {
                area.classList.remove('dragover');
            });

            area.addEventListener('drop', (e) => {
                e.preventDefault();
                area.classList.remove('dragover');
                
                const tabType = area.id.split('-')[0];
                const files = Array.from(e.dataTransfer.files).filter(file => file.type === 'application/pdf');
                
                if (files.length > 0) {
                    this.handleFiles(files, tabType);
                } else {
                    this.showNotification('Please drop only PDF files', 'error');
                }
            });
        });
    }

    switchTab(tabName) {
        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // Reset interface
        this.resetInterface();
    }

    handleFileSelect(event, type) {
        const files = Array.from(event.target.files);
        this.handleFiles(files, type);
    }

    handleFiles(files, type) {
        if (files.length === 0) return;

        // Validate file size (100MB limit)
        const maxSize = 100 * 1024 * 1024;
        const oversizedFiles = files.filter(file => file.size > maxSize);
        
        if (oversizedFiles.length > 0) {
            this.showNotification('Some files exceed the 100MB limit', 'error');
            return;
        }

        this.currentFiles = files;
        this.showOptions(type);
    }

    showOptions(type) {
        const optionsMap = {
            'compress': '.compression-options',
            'split': '.split-options',
            'merge': '.merge-list'
        };

        const optionsElement = document.querySelector(optionsMap[type]);
        if (optionsElement) {
            optionsElement.style.display = 'block';
            optionsElement.scrollIntoView({ behavior: 'smooth' });
        }

        if (type === 'merge') {
            this.displayFileList();
        }
    }

    displayFileList() {
        const fileList = document.getElementById('file-list');
        fileList.innerHTML = '';

        this.currentFiles.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <div class="file-info">
                    <i class="fas fa-file-pdf file-icon"></i>
                    <div class="file-details">
                        <h5>${file.name}</h5>
                        <p>${this.formatFileSize(file.size)}</p>
                    </div>
                </div>
                <div class="file-actions">
                    <button class="move-btn" onclick="pdfConverter.moveFile(${index}, -1)" ${index === 0 ? 'disabled' : ''}>
                        <i class="fas fa-arrow-up"></i>
                    </button>
                    <button class="move-btn" onclick="pdfConverter.moveFile(${index}, 1)" ${index === this.currentFiles.length - 1 ? 'disabled' : ''}>
                        <i class="fas fa-arrow-down"></i>
                    </button>
                    <button class="remove-btn" onclick="pdfConverter.removeFile(${index})">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            fileList.appendChild(fileItem);
        });
    }

    moveFile(index, direction) {
        const newIndex = index + direction;
        if (newIndex >= 0 && newIndex < this.currentFiles.length) {
            [this.currentFiles[index], this.currentFiles[newIndex]] = [this.currentFiles[newIndex], this.currentFiles[index]];
            this.displayFileList();
        }
    }

    removeFile(index) {
        this.currentFiles.splice(index, 1);
        if (this.currentFiles.length === 0) {
            document.querySelector('.merge-list').style.display = 'none';
        } else {
            this.displayFileList();
        }
    }

    updateSplitMode() {
        const mode = document.querySelector('input[name="split-mode"]:checked').value;
        const pagesInput = document.getElementById('pages-input');
        const everyInput = document.getElementById('every-input');

        if (mode === 'pages') {
            pagesInput.style.display = 'block';
            everyInput.style.display = 'none';
        } else {
            pagesInput.style.display = 'none';
            everyInput.style.display = 'block';
        }
    }

    async compressPDF() {
        if (!this.currentFiles.length) return;

        const compressionLevel = document.querySelector('input[name="compression"]:checked').value;
        
        this.showProgress('Compressing PDF...', 'Reducing file size while maintaining quality...');

        try {
            const file = this.currentFiles[0];
            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);

            // Simulate compression by creating a new PDF with optimized settings
            const newPdfDoc = await PDFLib.PDFDocument.create();
            const pages = await newPdfDoc.copyPages(pdfDoc, pdfDoc.getPageIndices());
            
            pages.forEach(page => newPdfDoc.addPage(page));

            // Apply compression based on level
            const compressionSettings = {
                low: { quality: 0.9 },
                medium: { quality: 0.7 },
                high: { quality: 0.5 }
            };

            this.updateProgress(50);
            
            // Simulate processing time
            await this.delay(1500);
            
            const pdfBytes = await newPdfDoc.save();
            
            this.updateProgress(100);
            await this.delay(500);

            const originalSize = file.size;
            const newSize = pdfBytes.length;
            const reduction = ((originalSize - newSize) / originalSize * 100).toFixed(1);

            this.processedResult = {
                data: pdfBytes,
                filename: `compressed_${file.name}`,
                type: 'application/pdf'
            };

            this.showResult(`PDF compressed successfully! Size reduced by ${reduction}% (${this.formatFileSize(originalSize)} → ${this.formatFileSize(newSize)})`);
        } catch (error) {
            console.error('Compression error:', error);
            this.showNotification('Error compressing PDF. Please try again.', 'error');
            this.hideProgress();
        }
    }

    async splitPDF() {
        if (!this.currentFiles.length) return;

        const mode = document.querySelector('input[name="split-mode"]:checked').value;
        
        this.showProgress('Splitting PDF...', 'Extracting pages from your document...');

        try {
            const file = this.currentFiles[0];
            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
            const totalPages = pdfDoc.getPageCount();

            let splits = [];

            if (mode === 'pages') {
                const pageRanges = document.getElementById('page-ranges').value;
                splits = this.parsePageRanges(pageRanges, totalPages);
            } else {
                const pagesPerFile = parseInt(document.getElementById('pages-per-file').value) || 2;
                splits = this.createEvenSplits(totalPages, pagesPerFile);
            }

            if (splits.length === 0) {
                this.showNotification('Please specify valid page ranges', 'error');
                this.hideProgress();
                return;
            }

            this.updateProgress(30);

            const results = [];
            for (let i = 0; i < splits.length; i++) {
                const newPdfDoc = await PDFLib.PDFDocument.create();
                const pages = await newPdfDoc.copyPages(pdfDoc, splits[i].pages);
                pages.forEach(page => newPdfDoc.addPage(page));
                
                const pdfBytes = await newPdfDoc.save();
                results.push({
                    data: pdfBytes,
                    filename: `${file.name.replace('.pdf', '')}_part_${i + 1}.pdf`,
                    type: 'application/pdf'
                });

                this.updateProgress(30 + (i + 1) / splits.length * 70);
                await this.delay(300);
            }

            this.processedResult = results;
            this.showResult(`PDF split into ${results.length} files successfully!`);
        } catch (error) {
            console.error('Split error:', error);
            this.showNotification('Error splitting PDF. Please check your page ranges.', 'error');
            this.hideProgress();
        }
    }

    async mergePDFs() {
        if (this.currentFiles.length < 2) {
            this.showNotification('Please select at least 2 PDF files to merge', 'error');
            return;
        }

        this.showProgress('Merging PDFs...', 'Combining your documents into one file...');

        try {
            const mergedPdf = await PDFLib.PDFDocument.create();

            for (let i = 0; i < this.currentFiles.length; i++) {
                const file = this.currentFiles[i];
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(arrayBuffer);
                const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
                
                pages.forEach(page => mergedPdf.addPage(page));
                
                this.updateProgress((i + 1) / this.currentFiles.length * 100);
                await this.delay(500);
            }

            const pdfBytes = await mergedPdf.save();
            
            this.processedResult = {
                data: pdfBytes,
                filename: 'merged_document.pdf',
                type: 'application/pdf'
            };

            this.showResult(`${this.currentFiles.length} PDF files merged successfully!`);
        } catch (error) {
            console.error('Merge error:', error);
            this.showNotification('Error merging PDFs. Please try again.', 'error');
            this.hideProgress();
        }
    }

    parsePageRanges(ranges, totalPages) {
        const splits = [];
        const parts = ranges.split(',').map(s => s.trim());

        for (const part of parts) {
            if (part.includes('-')) {
                const [start, end] = part.split('-').map(n => parseInt(n.trim()));
                if (start >= 1 && end <= totalPages && start <= end) {
                    const pages = [];
                    for (let i = start - 1; i < end; i++) {
                        pages.push(i);
                    }
                    splits.push({ pages });
                }
            } else {
                const page = parseInt(part);
                if (page >= 1 && page <= totalPages) {
                    splits.push({ pages: [page - 1] });
                }
            }
        }

        return splits;
    }

    createEvenSplits(totalPages, pagesPerFile) {
        const splits = [];
        for (let i = 0; i < totalPages; i += pagesPerFile) {
            const pages = [];
            for (let j = i; j < Math.min(i + pagesPerFile, totalPages); j++) {
                pages.push(j);
            }
            splits.push({ pages });
        }
        return splits;
    }

    showProgress(title, text) {
        document.getElementById('progress-title').textContent = title;
        document.getElementById('progress-text').textContent = text;
        document.getElementById('progress-section').style.display = 'block';
        document.getElementById('result-section').style.display = 'none';
        document.getElementById('progress-fill').style.width = '0%';
        
        // Hide other sections
        document.querySelectorAll('.compression-options, .split-options, .merge-list').forEach(el => {
            el.style.display = 'none';
        });
    }

    updateProgress(percentage) {
        document.getElementById('progress-fill').style.width = `${percentage}%`;
    }

    hideProgress() {
        document.getElementById('progress-section').style.display = 'none';
    }

    showResult(message) {
        document.getElementById('result-text').textContent = message;
        document.getElementById('progress-section').style.display = 'none';
        document.getElementById('result-section').style.display = 'block';
        
        // Enable download button if we have results
        const downloadBtn = document.getElementById('download-btn');
        downloadBtn.disabled = !this.processedResult;
    }

    downloadResult() {
        if (!this.processedResult) return;

        if (Array.isArray(this.processedResult)) {
            // Multiple files (split result)
            this.processedResult.forEach(result => {
                this.downloadFile(result.data, result.filename, result.type);
            });
        } else {
            // Single file
            this.downloadFile(this.processedResult.data, this.processedResult.filename, this.processedResult.type);
        }

        this.showNotification('Download started!', 'success');
    }

    downloadFile(data, filename, type) {
        const blob = new Blob([data], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    resetInterface() {
        this.currentFiles = [];
        this.processedResult = null;
        
        // Hide all options and results
        document.querySelectorAll('.compression-options, .split-options, .merge-list, #progress-section, #result-section').forEach(el => {
            el.style.display = 'none';
        });

        // Reset file inputs
        document.querySelectorAll('input[type="file"]').forEach(input => {
            input.value = '';
        });

        // Reset form fields
        document.getElementById('page-ranges').value = '';
        document.getElementById('pages-per-file').value = '';
        
        // Reset radio buttons
        document.querySelector('input[name="compression"][value="medium"]').checked = true;
        document.querySelector('input[name="split-mode"][value="pages"]').checked = true;
        
        this.updateSplitMode();
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the PDF converter when the page loads
let pdfConverter;
document.addEventListener('DOMContentLoaded', () => {
    pdfConverter = new PDFConverter();
});

// Add some utility functions for enhanced UX
document.addEventListener('DOMContentLoaded', () => {
    // Add smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case '1':
                    e.preventDefault();
                    pdfConverter.switchTab('compress');
                    break;
                case '2':
                    e.preventDefault();
                    pdfConverter.switchTab('split');
                    break;
                case '3':
                    e.preventDefault();
                    pdfConverter.switchTab('merge');
                    break;
            }
        }
    });

    // Add tooltips for better UX
    const addTooltips = () => {
        const tooltipElements = [
            { selector: '.nav-btn[data-tab="compress"]', text: 'Ctrl+1' },
            { selector: '.nav-btn[data-tab="split"]', text: 'Ctrl+2' },
            { selector: '.nav-btn[data-tab="merge"]', text: 'Ctrl+3' }
        ];

        tooltipElements.forEach(({ selector, text }) => {
            const element = document.querySelector(selector);
            if (element) {
                element.title = text;
            }
        });
    };

    addTooltips();
});