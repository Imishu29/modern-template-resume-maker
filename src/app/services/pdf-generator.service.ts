import { Injectable } from '@angular/core';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

@Injectable({
  providedIn: 'root'
})
export class PdfGeneratorService {

  constructor() { }

  /**
   * Generate PDF from HTML element while preserving design
   */
  async generatePDF(elementId: string, fileName: string = 'resume.pdf'): Promise<void> {
    try {
      // Show loading state
      this.showLoadingOverlay();

      // Get the HTML element
      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error(`Element with ID '${elementId}' not found`);
      }

      // Store original styles
      const originalTransform = (element as HTMLElement).style.transform;
      
      // Reset any zoom/scale for PDF generation
      (element as HTMLElement).style.transform = 'scale(1)';

      // Configure html2canvas options for best quality
      const canvas = await html2canvas(element, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight,
        onclone: (clonedDoc) => {
          // Ensure fonts are loaded in cloned document
          const clonedElement = clonedDoc.getElementById(elementId);
          if (clonedElement) {
            clonedElement.style.fontFamily = getComputedStyle(element).fontFamily;
          }
        }
      });

      // Restore original transform
      (element as HTMLElement).style.transform = originalTransform;

      // Calculate PDF dimensions
      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Create PDF
      const pdf = new jsPDF({
        orientation: imgHeight > 297 ? 'portrait' : 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Add image to PDF
      const imgData = canvas.toDataURL('image/png', 1.0);
      
      // Check if content fits on one page
      if (imgHeight <= 297) {
        // Single page
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight, '', 'FAST');
      } else {
        // Multiple pages needed
        let heightLeft = imgHeight;
        let position = 0;
        let pageHeight = 297; // A4 height in mm

        // Add first page
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, '', 'FAST');
        heightLeft -= pageHeight;

        // Add remaining pages
        while (heightLeft > 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, '', 'FAST');
          heightLeft -= pageHeight;
        }
      }

      // Save the PDF
      pdf.save(fileName);

      // Hide loading state
      this.hideLoadingOverlay();

    } catch (error) {
      console.error('Error generating PDF:', error);
      this.hideLoadingOverlay();
      throw error;
    }
  }

  /**
   * Generate PDF with better page breaks
   */
  async generatePDFWithPageBreaks(elementId: string, fileName: string = 'resume.pdf'): Promise<void> {
    try {
      this.showLoadingOverlay();

      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error(`Element with ID '${elementId}' not found`);
      }

      // Clone element for manipulation
      const clonedElement = element.cloneNode(true) as HTMLElement;
      
      // Create temporary container
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-99999px';
      container.style.width = '794px'; // A4 width at 96 DPI
      container.appendChild(clonedElement);
      document.body.appendChild(container);

      // Apply print styles
      this.applyPrintStyles(clonedElement);

      // Generate canvas
      const canvas = await html2canvas(clonedElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: 794,
        height: clonedElement.scrollHeight
      });

      // Remove temporary container
      document.body.removeChild(container);

      // Generate PDF
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      let heightLeft = imgHeight;
      let position = 0;

      // Add pages
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(fileName);
      this.hideLoadingOverlay();

    } catch (error) {
      console.error('Error generating PDF:', error);
      this.hideLoadingOverlay();
      throw error;
    }
  }

  /**
   * Open PDF in new window
   */
  async openPDFInNewWindow(elementId: string): Promise<void> {
    try {
      this.showLoadingOverlay();

      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error(`Element with ID '${elementId}' not found`);
      }

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      if (imgHeight <= 297) {
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imgWidth, imgHeight);
      } else {
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= 297;

        while (heightLeft > 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= 297;
        }
      }

      // Open in new window
      const pdfBlob = pdf.output('blob');
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, '_blank');

      this.hideLoadingOverlay();

    } catch (error) {
      console.error('Error opening PDF:', error);
      this.hideLoadingOverlay();
      throw error;
    }
  }

  /**
   * Get PDF as base64 string
   */
  async getPDFAsBase64(elementId: string): Promise<string> {
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error(`Element with ID '${elementId}' not found`);
      }

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imgWidth, imgHeight);

      return pdf.output('datauristring');

    } catch (error) {
      console.error('Error generating PDF base64:', error);
      throw error;
    }
  }

  /**
   * Apply print-specific styles to element
   */
  private applyPrintStyles(element: HTMLElement): void {
    // Remove shadows for cleaner print
    element.style.boxShadow = 'none';
    
    // Ensure white background
    element.style.backgroundColor = '#ffffff';
    
    // Remove any transform/scale
    element.style.transform = 'none';
    
    // Set explicit width for A4
    element.style.width = '794px';
    element.style.maxWidth = '794px';
    element.style.margin = '0';
    element.style.padding = '20px';
    
    // Force page breaks at appropriate places
    const sections = element.querySelectorAll('.section, .block');
    sections.forEach((section) => {
      (section as HTMLElement).style.pageBreakInside = 'avoid';
    });
  }

  /**
   * Show loading overlay
   */
  private showLoadingOverlay(): void {
    const overlay = document.createElement('div');
    overlay.id = 'pdf-loading-overlay';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 9999;
    `;
    
    const spinner = document.createElement('div');
    spinner.style.cssText = `
      width: 50px;
      height: 50px;
      border: 3px solid #f3f3f3;
      border-top: 3px solid #3498db;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    `;
    
    const style = document.createElement('style');
    style.textContent = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    
    overlay.appendChild(spinner);
    document.head.appendChild(style);
    document.body.appendChild(overlay);
  }

  /**
   * Hide loading overlay
   */
  private hideLoadingOverlay(): void {
    const overlay = document.getElementById('pdf-loading-overlay');
    if (overlay) {
      overlay.remove();
    }
  }
}