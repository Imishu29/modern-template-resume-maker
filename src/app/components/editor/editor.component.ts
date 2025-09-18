import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray } from '@angular/forms';
import { Resume } from '../../models/resume.model';
import { PdfGeneratorService } from '../../services/pdf-generator.service';
// Import all templates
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
export class EditorComponent implements OnInit {
  resumeForm!: FormGroup;
  selectedTemplate: number = 1;
  activeModal: string | null = null;
  activeSection: string | null = null;
  
  colorPresets = [
    { primary: '#2563eb', secondary: '#3b82f6', name: 'Ocean Blue' },
    { primary: '#dc2626', secondary: '#ef4444', name: 'Ruby Red' },
    { primary: '#16a34a', secondary: '#22c55e', name: 'Emerald' },
    { primary: '#9333ea', secondary: '#a855f7', name: 'Purple' },
    { primary: '#ea580c', secondary: '#f97316', name: 'Orange' }
  ];

  sections = [
    { id: 'personal', icon: 'fas fa-user', label: 'Personal Info', color: '#6366f1' },
    { id: 'experience', icon: 'fas fa-briefcase', label: 'Experience', color: '#10b981' },
    { id: 'education', icon: 'fas fa-graduation-cap', label: 'Education', color: '#f59e0b' },
    { id: 'skills', icon: 'fas fa-code', label: 'Skills', color: '#ec4899' },
    { id: 'projects', icon: 'fas fa-project-diagram', label: 'Projects', color: '#8b5cf6' },
    { id: 'certifications', icon: 'fas fa-certificate', label: 'Certifications', color: '#14b8a6' },
    { id: 'awards', icon: 'fas fa-trophy', label: 'Awards', color: '#f97316' },
    { id: 'interests', icon: 'fas fa-heart', label: 'Interests', color: '#ef4444' },
    { id: 'settings', icon: 'fas fa-cog', label: 'Settings', color: '#6b7280' }
  ];

  constructor(
    private fb: FormBuilder,
    private pdfService: PdfGeneratorService
  ) {}

  ngOnInit() {
    this.initializeForm();
    this.loadSelectedTemplate();
    this.loadSavedData();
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
        secondaryColor: ['#8b5cf6'],
        textColor: ['#1f2937'],
        backgroundColor: ['#ffffff'],
        fontSize: ['medium'],
        fontFamily: ['Inter']
      })
    });
  }

  // Helper methods for template
  getActiveSectionIcon(): string {
    const section = this.sections.find(s => s.id === this.activeSection);
    return section ? section.icon : '';
  }

  getActiveSectionLabel(): string {
    const section = this.sections.find(s => s.id === this.activeSection);
    return section ? section.label : '';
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

  openModal(section: string) {
    this.activeSection = section;
    this.activeModal = 'section-modal';
  }

  closeModal() {
    this.activeModal = null;
    this.activeSection = null;
    this.saveData();
  }

  // Form Array Getters
  get experienceArray() { return this.resumeForm.get('experience') as FormArray; }
  get educationArray() { return this.resumeForm.get('education') as FormArray; }
  get projectsArray() { return this.resumeForm.get('projects') as FormArray; }
  get certificationsArray() { return this.resumeForm.get('certifications') as FormArray; }
  get awardsArray() { return this.resumeForm.get('awards') as FormArray; }
  get languagesArray() { return this.resumeForm.get('skills.languages') as FormArray; }

  // Add Methods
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
  }

  addAward() {
    const awardForm = this.fb.group({
      title: [''],
      issuer: [''],
      date: [''],
      description: ['']
    });
    this.awardsArray.push(awardForm);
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
    localStorage.setItem('resumeData', JSON.stringify(this.resumeForm.value));
  }

  async downloadPDF() {
    const elementId = `template-${this.selectedTemplate}`;
    await this.pdfService.generatePDF(elementId, 'My_Resume.pdf');
  }

  // Image Upload
  onImageUpload(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.resumeForm.patchValue({
          personalInfo: {
            profileImage: e.target.result
          }
        });
      };
      reader.readAsDataURL(file);
    }
  }

  // Color Management
  applyColorPreset(preset: any) {
    this.resumeForm.patchValue({
      settings: {
        primaryColor: preset.primary,
        secondaryColor: preset.secondary
      }
    });
  }
}