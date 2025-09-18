import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Injectable({
  providedIn: 'root'
})
export class PdfGeneratorService {
  
  async generatePDF(elementId: string, filename: string = 'resume.pdf') {
    const element = document.getElementById(elementId);
    
    if (!element) {
      console.error('Element not found');
      return;
    }

    try {
      // Show loading
      const loadingDiv = document.createElement('div');
      loadingDiv.innerHTML = `
        <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); 
                    background: white; padding: 20px; border-radius: 10px; 
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2); z-index: 9999;">
          <div style="text-align: center;">
            <div class="spinner"></div>
            <p style="margin-top: 10px; font-weight: 600;">Generating PDF...</p>
          </div>
        </div>
        <style>
          .spinner {
            border: 4px solid #f3f3f3;
            border-top: 4px solid #6366f1;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        </style>
      `;
      document.body.appendChild(loadingDiv);

      // Generate canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      // Calculate dimensions
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      let position = 0;

      // Add first page
      pdf.addImage(
        canvas.toDataURL('image/png'),
        'PNG',
        0,
        position,
        imgWidth,
        imgHeight
      );
      heightLeft -= pageHeight;

      // Add additional pages if needed
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(
          canvas.toDataURL('image/png'),
          'PNG',
          0,
          position,
          imgWidth,
          imgHeight
        );
        heightLeft -= pageHeight;
      }

      // Save PDF
      pdf.save(filename);

      // Remove loading
      document.body.removeChild(loadingDiv);

      // Show success message
      this.showSuccess('PDF generated successfully!');

    } catch (error) {
      console.error('Error generating PDF:', error);
      this.showError('Error generating PDF. Please try again.');
    }
  }

  private showSuccess(message: string) {
    const successDiv = document.createElement('div');
    successDiv.innerHTML = `
      <div style="position: fixed; top: 20px; right: 20px; background: #10b981; 
                  color: white; padding: 15px 20px; border-radius: 8px; 
                  box-shadow: 0 4px 20px rgba(0,0,0,0.1); z-index: 9999;
                  animation: slideIn 0.3s ease-out;">
        <i class="fas fa-check-circle" style="margin-right: 10px;"></i>
        ${message}
      </div>
      <style>
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      </style>
    `;
    document.body.appendChild(successDiv);
    setTimeout(() => document.body.removeChild(successDiv), 3000);
  }

  private showError(message: string) {
    const errorDiv = document.createElement('div');
    errorDiv.innerHTML = `
      <div style="position: fixed; top: 20px; right: 20px; background: #ef4444; 
                  color: white; padding: 15px 20px; border-radius: 8px; 
                  box-shadow: 0 4px 20px rgba(0,0,0,0.1); z-index: 9999;">
        <i class="fas fa-exclamation-circle" style="margin-right: 10px;"></i>
        ${message}
      </div>
    `;
    document.body.appendChild(errorDiv);
    setTimeout(() => document.body.removeChild(errorDiv), 3000);
  }
}