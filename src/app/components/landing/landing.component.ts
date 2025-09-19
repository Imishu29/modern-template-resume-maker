import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss']
})
export class LandingComponent {
  showUploadModal = false;
  uploadedFile: File | null = null;
  uploadProgress = 0;
  isProcessing = false;

  constructor(private router: Router) {}

  createNewResume() {
 
    this.router.navigate(['/templates']);
  }

  openUploadModal() {
    this.showUploadModal = true;
  }

  closeUploadModal() {
    this.showUploadModal = false;
    this.uploadedFile = null;
    this.uploadProgress = 0;
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.uploadedFile = file;
      this.processFile();
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.uploadedFile = files[0];
      this.processFile();
    }
  }

  processFile() {
    if (!this.uploadedFile) return;

    this.isProcessing = true;
    
    // Simulate file processing
    const interval = setInterval(() => {
      this.uploadProgress += 10;
      if (this.uploadProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          this.parseResume();
        }, 500);
      }
    }, 200);
  }

  parseResume() {
    // Here you would parse the PDF/DOCX
    // For now, we'll just navigate to template selection
    localStorage.setItem('resumeUploaded', 'true');
    this.router.navigate(['/templates']);
  }
}