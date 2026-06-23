const PDFDocument = require('pdfkit');
const fs = require('fs');

// Create a new PDF document with consistent margins
const doc = new PDFDocument({
    margin: 50,
    size: 'A4',
    bufferPages: true // Enable buffer pages for consistent formatting
});

// Save PDF file
doc.pipe(fs.createWriteStream('example.pdf'));

// Page width and height
const pageWidth = doc.page.width;
const pageHeight = doc.page.height;

// Function to add a single diagonal watermark on a page
const addWatermark = (doc) => {
    doc.save();
    doc.fontSize(40)
        .fillColor('gray')
        .opacity(0.2)
        .rotate(45, { origin: [pageWidth / 2, pageHeight / 2] })
        .text('AP-2024-001', pageWidth / 12, pageHeight / 2, { align: 'center' })
        .restore();
    doc.opacity(1).fillColor('black'); // Reset styles with correct opacity value
};

// Function to draw a border on a page
const drawBorder = (doc) => {
    doc.rect(20, 20, pageWidth - 40, pageHeight - 40).stroke();
};

// Track pages that have been formatted
const formattedPages = new Set();

// Apply formatting to a page
const formatPage = (pageNum) => {
    if (!formattedPages.has(pageNum)) {
        doc.switchToPage(pageNum);
        drawBorder(doc);
        addWatermark(doc);
        formattedPages.add(pageNum);
    }
};

// Format the first page
formatPage(0);

// Add event listener for page additions (this will only track new pages)
doc.on('pageAdded', () => {
    const pageNum = doc.bufferedPageRange().count - 1;
    formatPage(pageNum);
});

// Place heading at the top with fixed position and explicit styling
doc
    .font('Helvetica-Bold')
    .fontSize(20)
    .text('Approval Document', 50, 50, { align: 'center', width: pageWidth - 100 });

// Set starting position for content below the heading with appropriate spacing
let y = 80;

// Define form fields
const formFields = [
    ['Approval Number', 'AP-2024-001', 'Date', '2024-08-06'],
    ['Category', 'Finance', 'Vertical', 'Operations'],
    ['Sub Vertical', 'Accounting', 'Initiator', 'Arun'],
    ['Department', 'Finance Dept', 'Status', 'Pending'],
];

// Starting position for form fields
const x1 = 50;
const x2 = 300;
const rowHeight = 25;

// Draw form fields with consistent styling and checking for page breaks
doc.fontSize(12); // Fixed standard font size for form fields
formFields.forEach(([label1, value1, label2, value2]) => {
    // Check if we need to move to a new page
    if (y + rowHeight >= pageHeight - 50) {
        doc.addPage();
        y = 50; // Reset Y position after adding a new page
    }

    doc.font('Helvetica-Bold').text(`${label1}:`, x1, y, { continued: false });
    doc.font('Helvetica').text(value1, x1 + 150, y, { width: 140 });

    if (label2) {
        doc.font('Helvetica-Bold').text(`${label2}:`, x2, y, { continued: false });
        doc.font('Helvetica').text(value2, x2 + 100, y, { width: 140 });
    }

    y += rowHeight; // Move down for the next row
});

// Adding "Subject" field
if (y + rowHeight >= pageHeight - 50) {
    doc.addPage();
    y = 50;
}
doc.font('Helvetica-Bold').fontSize(12).text('Subject:', x1, y, { continued: false });
doc.font('Helvetica').text('Budget Approval', x1 + 100, y);
y += rowHeight;

// Adding "Description" field spanning full width
if (y + rowHeight >= pageHeight - 50) {
    doc.addPage();
    y = 50;
}
doc.font('Helvetica-Bold').fontSize(12).text('Description:', x1, y, { continued: false });
y += 25;

// Function to safely add long text with proper page breaks
const addLongText = (text, repetitions) => {
    const fullText = text.repeat(repetitions);
    
    // Split the text into manageable chunks to avoid overwhelming PDFKit
    const chunkSize = 500; // characters per chunk
    const chunks = [];
    
    for (let i = 0; i < fullText.length; i += chunkSize) {
        chunks.push(fullText.substring(i, i + chunkSize));
    }
    
    // Add each chunk to the document, handling page breaks
    chunks.forEach((chunk, index) => {
        // Check if we need a new page
        if (doc.y + 100 >= pageHeight - 50) {
            doc.addPage();
            y = 50;
            doc.y = y;
        }
        
        doc.font('Helvetica').fontSize(12).text(chunk, x1, doc.y, { 
            width: pageWidth - 100,
            align: 'left',
            continued: index < chunks.length - 1
        });
    });
    
    return doc.y;
};

// Add the long description text (200 repetitions)
y = addLongText('Approval required for Q3 budget allocation. ', 1);

// Add spacing after description
y = doc.y + 20;

// Subheading sections
const sections = ['Activity Log:', 'Web Links:'];

sections.forEach((section) => {
    if (y + 50 >= pageHeight - 50) {
        doc.addPage();
        y = 50;
    }

    doc.font('Helvetica-Bold').fontSize(14).text(section, 50, y, { continued: false });
    y = doc.y + 10;

    if (section === 'Web Links:') {
        // Adding a dummy clickable link
        doc.fillColor('blue')
            .fontSize(12)
            .text('https://www.google.com', 50, y, {
                link: 'https://www.google.com',
            })
            .fillColor('black'); // Reset color
    } else {
        // Dummy content for "Activity Log"
        doc.font('Helvetica').fontSize(12).text('Sample data for Activity Log ', 50, y, { width: 500 });
    }

    y = doc.y + 20;
});

// No need to re-format all pages here, as we already did it through the event listener
// and tracking in formatPage


doc.end();

console.log('PDF Generated: example.pdf');