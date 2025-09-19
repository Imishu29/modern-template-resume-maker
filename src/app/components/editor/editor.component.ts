declare var bootstrap: any;

import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray } from '@angular/forms';
import { Resume } from '../../models/resume.model';
import { PdfGeneratorService } from '../../services/pdf-generator.service';
import { Template1Component } from '../templates/template1/template1.component';
import { Template2Component } from '../templates/template2/template2.component';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule,
    Template1Component,
    Template2Component
  ],
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.scss']
})
export class EditorComponent implements OnInit, AfterViewInit {
  resumeForm!: FormGroup;
  selectedTemplate: number = 1;
  activeModal: any = null;
  activeSection: string | null = null;
  isSaving: boolean = false;
  lastSaved: Date | null = null;
  zoomLevel: number = 100;
  
  colorPresets = [
    { primary: '#6366f1', secondary: '#818cf8', accent: '#c7d2fe', name: 'Indigo Dream', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
    { primary: '#ec4899', secondary: '#f472b6', accent: '#fce7f3', name: 'Pink Passion', gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
    { primary: '#10b981', secondary: '#34d399', accent: '#d1fae5', name: 'Emerald Fresh', gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' },
    { primary: '#f59e0b', secondary: '#fbbf24', accent: '#fef3c7', name: 'Amber Glow', gradient: 'linear-gradient(135deg, #f2994a 0%, #f2c94c 100%)' },
    { primary: '#8b5cf6', secondary: '#a78bfa', accent: '#ede9fe', name: 'Purple Haze', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
    { primary: '#ef4444', secondary: '#f87171', accent: '#fee2e2', name: 'Red Velvet', gradient: 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)' },
    { primary: '#06b6d4', secondary: '#22d3ee', accent: '#cffafe', name: 'Cyan Ocean', gradient: 'linear-gradient(135deg, #2af598 0%, #009efd 100%)' },
    { primary: '#84cc16', secondary: '#a3e635', accent: '#ecfccb', name: 'Lime Zest', gradient: 'linear-gradient(135deg, #56ab2f 0%, #a8e063 100%)' }
  ];

  sections = [
    { 
      id: 'personal', 
      icon: 'bi bi-person-badge-fill', 
      label: 'Personal Info', 
      color: '#6366f1',
      description: 'Basic information about you'
    },
    { 
      id: 'experience', 
      icon: 'bi bi-briefcase-fill', 
      label: 'Experience', 
      color: '#10b981',
      description: 'Your work history'
    },
    { 
      id: 'education', 
      icon: 'bi bi-mortarboard-fill', 
      label: 'Education', 
      color: '#f59e0b',
      description: 'Academic qualifications'
    },
    { 
      id: 'skills', 
      icon: 'bi bi-code-slash', 
      label: 'Skills', 
      color: '#ec4899',
      description: 'Technical & soft skills'
    },
    { 
      id: 'projects', 
      icon: 'bi bi-kanban', 
      label: 'Projects', 
      color: '#8b5cf6',
      description: 'Showcase your work'
    },
    { 
      id: 'certifications', 
      icon: 'bi bi-award-fill', 
      label: 'Certifications', 
      color: '#14b8a6',
      description: 'Professional certificates'
    },
    { 
      id: 'awards', 
      icon: 'bi bi-trophy-fill', 
      label: 'Awards', 
      color: '#f97316',
      description: 'Achievements & honors'
    },
    { 
      id: 'interests', 
      icon: 'bi bi-heart-fill', 
      label: 'Interests', 
      color: '#ef4444',
      description: 'Hobbies & passions'
    }
  ];

  fonts = [
    { name: 'Inter', value: 'Inter, sans-serif', preview: 'Modern & Clean' },
    { name: 'Roboto', value: 'Roboto, sans-serif', preview: 'Google Style' },
    { name: 'Poppins', value: 'Poppins, sans-serif', preview: 'Rounded & Friendly' },
    { name: 'Playfair Display', value: 'Playfair Display, serif', preview: 'Elegant Serif' },
    { name: 'Montserrat', value: 'Montserrat, sans-serif', preview: 'Professional' },
    { name: 'Lato', value: 'Lato, sans-serif', preview: 'Humanist' },
    { name: 'Open Sans', value: 'Open Sans, sans-serif', preview: 'Neutral' },
    { name: 'Raleway', value: 'Raleway, sans-serif', preview: 'Stylish' }
  ];

  constructor(
    private fb: FormBuilder,
    private pdfService: PdfGeneratorService
  ) {}

  ngOnInit() {
    this.initializeForm();
    this.loadSelectedTemplate();
    this.loadSavedData();
    this.initializeAutoSave();
  }

  ngAfterViewInit() {
    // Initialize tooltips
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(tooltipTriggerEl => {
      new bootstrap.Tooltip(tooltipTriggerEl);
    });
  }

  initializeForm() {
    this.resumeForm = this.fb.group({
      personalInfo: this.fb.group({
        fullName: [''],
        title: [''],
        email: [''],
        phone: [''],
        location: [''],
        linkedin: [''],
        github: [''],
        portfolio: [''],
        summary: [''],
        profileImage: ['']
      }),
      experience: this.fb.array([]),
      education: this.fb.array([]),
      skills: this.fb.group({
        technical: [[]],
        soft: [[]],
        languages: this.fb.array([]),
        frameworks: [[]],
        databases: [[]],
        tools: [[]]
      }),
      projects: this.fb.array([]),
      certifications: this.fb.array([]),
      awards: this.fb.array([]),
      interests: [[]],
      settings: this.fb.group({
        theme: ['modern'],
        primaryColor: ['#6366f1'],
        secondaryColor: ['#818cf8'],
        accentColor: ['#c7d2fe'],
        textColor: ['#1f2937'],
        backgroundColor: ['#ffffff'],
        fontSize: ['medium'],
        fontFamily: ['Inter, sans-serif']
      })
    });
  }

  initializeAutoSave() {
    this.resumeForm.valueChanges.subscribe(() => {
      this.saveData();
    });
  }

  openModal(sectionId: string) {
    this.activeSection = sectionId;
    const modalElement = document.getElementById('sectionModal');
    if (modalElement) {
      this.activeModal = new bootstrap.Modal(modalElement);
      this.activeModal.show();
    }
  }

  closeModal() {
    if (this.activeModal) {
      this.activeModal.hide();
    }
    this.activeSection = null;
  }

  getActiveSectionData() {
    return this.sections.find(s => s.id === this.activeSection);
  }

  // Zoom controls
  zoomIn() {
    if (this.zoomLevel < 150) {
      this.zoomLevel += 10;
    }
  }

  zoomOut() {
    if (this.zoomLevel > 50) {
      this.zoomLevel -= 10;
    }
  }

  resetZoom() {
    this.zoomLevel = 100;
  }

  // Form Array Getters
  get experienceArray() { return this.resumeForm.get('experience') as FormArray; }
  get educationArray() { return this.resumeForm.get('education') as FormArray; }
  get projectsArray() { return this.resumeForm.get('projects') as FormArray; }
  get certificationsArray() { return this.resumeForm.get('certifications') as FormArray; }
  get awardsArray() { return this.resumeForm.get('awards') as FormArray; }
  get languagesArray() { return this.resumeForm.get('skills.languages') as FormArray; }

  // Add Methods with animations
  addExperience() {
    const experienceForm = this.fb.group({
      jobTitle: [''],
      company: [''],
      location: [''],
      startDate: [''],
      endDate: [''],
      current: [false],
      description: [''],
      achievements: [[]]
    });
    this.experienceArray.push(experienceForm);
    this.showToast('Experience section added', 'success');
  }

  addEducation() {
    const educationForm = this.fb.group({
      degree: [''],
      institution: [''],
      location: [''],
      startDate: [''],
      endDate: [''],
      gpa: [''],
      achievements: [[]]
    });
    this.educationArray.push(educationForm);
    this.showToast('Education section added', 'success');
  }

  addProject() {
    const projectForm = this.fb.group({
      name: [''],
      description: [''],
      technologies: [[]],
      link: [''],
      github: [''],
      highlights: [[]]
    });
    this.projectsArray.push(projectForm);
    this.showToast('Project section added', 'success');
  }

  addCertification() {
    const certForm = this.fb.group({
      name: [''],
      issuer: [''],
      date: [''],
      credentialId: [''],
      link: ['']
    });
    this.certificationsArray.push(certForm);
    this.showToast('Certification added', 'success');
  }

  addAward() {
    const awardForm = this.fb.group({
      title: [''],
      issuer: [''],
      date: [''],
      description: ['']
    });
    this.awardsArray.push(awardForm);
    this.showToast('Award added', 'success');
  }

  addLanguage() {
    const langForm = this.fb.group({
      name: [''],
      level: ['']
    });
    this.languagesArray.push(langForm);
  }

  removeItem(array: FormArray, index: number) {
    array.removeAt(index);
    this.showToast('Item removed', 'warning');
  }

  // Update methods
  updateSkills(skillType: string, value: string) {
    const skills = value.split(',').map(s => s.trim()).filter(s => s);
    const currentSkills = this.resumeForm.get('skills')?.value || {};
    
    this.resumeForm.patchValue({
      skills: {
        ...currentSkills,
        [skillType]: skills
      }
    });
  }

  updateProjectTechnologies(index: number, value: string) {
    const technologies = value.split(',').map(s => s.trim()).filter(s => s);
    const projectControl = this.projectsArray.at(index);
    if (projectControl) {
      projectControl.patchValue({ technologies });
    }
  }

  updateInterests(value: string) {
    const interests = value.split(',').map(s => s.trim()).filter(s => s);
    this.resumeForm.patchValue({ interests });
  }

  // Save & Export
  saveData() {
    this.isSaving = true;
    localStorage.setItem('resumeData', JSON.stringify(this.resumeForm.value));
    this.lastSaved = new Date();
    setTimeout(() => {
      this.isSaving = false;
    }, 500);
  }

  async downloadPDF() {
    this.showToast('Generating PDF...', 'info');
    const elementId = `template-${this.selectedTemplate}`;
    await this.pdfService.generatePDF(elementId, 'My_Resume.pdf');
    this.showToast('PDF downloaded successfully!', 'success');
  }

  // Image Upload
  onImageUpload(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5000000) { // 5MB limit
        this.showToast('Image size should be less than 5MB', 'error');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.resumeForm.patchValue({
          personalInfo: {
            profileImage: e.target.result
          }
        });
        this.showToast('Profile image uploaded', 'success');
      };
      reader.readAsDataURL(file);
    }
  }

  // Color Management
  applyColorPreset(preset: any) {
    this.resumeForm.patchValue({
      settings: {
        primaryColor: preset.primary,
        secondaryColor: preset.secondary,
        accentColor: preset.accent
      }
    });
    this.showToast(`Applied ${preset.name} theme`, 'success');
  }

  applyFont(font: any) {
    this.resumeForm.patchValue({
      settings: {
        fontFamily: font.value
      }
    });
  }

  // Toast notification
  showToast(message: string, type: 'success' | 'error' | 'warning' | 'info') {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toastId = `toast-${Date.now()}`;
    const toastHTML = `
      <div id="${toastId}" class="toast align-items-center text-white bg-${this.getToastClass(type)} border-0" role="alert">
        <div class="d-flex">
          <div class="toast-body">
            <i class="bi ${this.getToastIcon(type)} me-2"></i>
            ${message}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    const toastElement = document.getElementById(toastId);
    if (toastElement) {
      const toast = new bootstrap.Toast(toastElement);
      toast.show();
      
      toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
      });
    }
  }

  private getToastClass(type: string): string {
    const classes: any = {
      'success': 'success',
      'error': 'danger',
      'warning': 'warning',
      'info': 'info'
    };
    return classes[type] || 'primary';
  }

  private getToastIcon(type: string): string {
    const icons: any = {
      'success': 'bi-check-circle-fill',
      'error': 'bi-x-circle-fill',
      'warning': 'bi-exclamation-triangle-fill',
      'info': 'bi-info-circle-fill'
    };
    return icons[type] || 'bi-info-circle-fill';
  }

  loadSelectedTemplate() {
    const templateId = localStorage.getItem('selectedTemplate');
    if (templateId) {
      this.selectedTemplate = parseInt(templateId);
    }
  }

  loadSavedData() {
    const savedData = localStorage.getItem('resumeData');
    if (savedData) {
      const data = JSON.parse(savedData);
      // Load data into form
    }
  }
}