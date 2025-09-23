import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray } from '@angular/forms';
import { Resume } from '../../models/resume.model';
import { PdfGeneratorService } from '../../services/pdf-generator.service';
import { Template1Component } from '../templates/template1/template1.component';
import { Template2Component } from '../templates/template2/template2.component';
import { Template3Component } from '../templates/template3/template3.component';
import { Template4Component } from '../templates/template4/template4.component';
import { Template5Component } from '../templates/template5/template5.component';
import { Template6Component } from '../templates/template6/template6.component';
import { Template7Component } from '../templates/template7/template7.component';
import { Template8Component } from '../templates/template8/template8.component';
import { Template9Component } from '../templates/template9/template9.component';
import { Template10Component } from '../templates/template10/template10.component';

@Component({
  selector: 'app-resume-builder',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule,
    Template1Component,
    Template2Component,
    Template3Component,
    Template4Component,
    Template5Component,
    Template6Component,
    Template7Component,
    Template8Component,
    Template9Component,
    Template10Component
  ],
  templateUrl: './resume-builder.component.html',
  styleUrls: ['./resume-builder.component.scss']
})
export class ResumeBuilderComponent implements OnInit {
  resumeForm!: FormGroup;
  selectedTemplate: number = 1;
  previewMode: boolean = false;
  
  templates = [
    { id: 1, name: 'Modern Professional', preview: 'assets/template1.png' },
    { id: 2, name: 'Creative Designer', preview: 'assets/template2.png' },
    { id: 3, name: 'Minimal Clean', preview: 'assets/template3.png' },
    { id: 4, name: 'Tech Savvy', preview: 'assets/template4.png' },
    { id: 5, name: 'Executive Elite', preview: 'assets/template5.png' },
    { id: 6, name: 'Developer Focus', preview: 'assets/template6.png' },
    { id: 7, name: 'Gradient Modern', preview: 'assets/template7.png' },
    { id: 8, name: 'Two Column Pro', preview: 'assets/template8.png' },
    { id: 9, name: 'ATS Friendly', preview: 'assets/template9.png' },
    { id: 10, name: 'Creative Portfolio', preview: 'assets/template10.png' }
  ];

  colorPresets = [
    { primary: '#2563eb', secondary: '#3b82f6', name: 'Ocean Blue' },
    { primary: '#dc2626', secondary: '#ef4444', name: 'Ruby Red' },
    { primary: '#16a34a', secondary: '#22c55e', name: 'Emerald' },
    { primary: '#9333ea', secondary: '#a855f7', name: 'Purple' },
    { primary: '#ea580c', secondary: '#f97316', name: 'Orange' },
    { primary: '#0891b2', secondary: '#06b6d4', name: 'Cyan' },
    { primary: '#be185d', secondary: '#ec4899', name: 'Pink' },
    { primary: '#4f46e5', secondary: '#6366f1', name: 'Indigo' },
    { primary: '#059669', secondary: '#10b981', name: 'Teal' },
    { primary: '#7c3aed', secondary: '#8b5cf6', name: 'Violet' }
  ];

  constructor(
    private fb: FormBuilder,
    private pdfService: PdfGeneratorService
  ) {}

  ngOnInit() {
    this.initializeForm();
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
      references: this.fb.array([]),
      customSections: this.fb.array([]),
      settings: this.fb.group({
        theme: ['modern'],
        primaryColor: ['#2563eb'],
        secondaryColor: ['#3b82f6'],
        textColor: ['#1f2937'],
        backgroundColor: ['#ffffff'],
        fontSize: ['medium'],
        fontFamily: ['Inter']
      })
    });
  }

  // Form Array Getters
  get experienceArray() { return this.resumeForm.get('experience') as FormArray; }
  get educationArray() { return this.resumeForm.get('education') as FormArray; }
  get projectsArray() { return this.resumeForm.get('projects') as FormArray; }
  get certificationsArray() { return this.resumeForm.get('certifications') as FormArray; }
  get awardsArray() { return this.resumeForm.get('awards') as FormArray; }
  get referencesArray() { return this.resumeForm.get('references') as FormArray; }
  get customSectionsArray() { return this.resumeForm.get('customSections') as FormArray; }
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

  addReference() {
    const refForm = this.fb.group({
      name: [''],
      title: [''],
      company: [''],
      email: [''],
      phone: ['']
    });
    this.referencesArray.push(refForm);
  }

  addCustomSection() {
    const customForm = this.fb.group({
      title: [''],
      content: ['']
    });
    this.customSectionsArray.push(customForm);
  }

  addLanguage() {
    const langForm = this.fb.group({
      name: [''],
      level: ['']
    });
    this.languagesArray.push(langForm);
  }

  // Remove Methods
  removeItem(array: FormArray, index: number) {
    array.removeAt(index);
  }

  // Save & Load
  saveData() {
    localStorage.setItem('resumeData', JSON.stringify(this.resumeForm.value));
    localStorage.setItem('selectedTemplate', this.selectedTemplate.toString());
  }

  loadSavedData() {
    const savedData = localStorage.getItem('resumeData');
    const savedTemplate = localStorage.getItem('selectedTemplate');
    
    if (savedData) {
      const data = JSON.parse(savedData);
      this.resumeForm.patchValue(data);
      
      // Rebuild arrays
      if (data.experience) {
        data.experience.forEach(() => this.addExperience());
      }
      if (data.education) {
        data.education.forEach(() => this.addEducation());
      }
      if (data.projects) {
        data.projects.forEach(() => this.addProject());
      }
    }
    
    if (savedTemplate) {
      this.selectedTemplate = parseInt(savedTemplate);
    }
  }

  // Template Selection
  selectTemplate(templateId: number) {
    this.selectedTemplate = templateId;
    this.saveData();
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

  // Preview & Export
  togglePreview() {
    this.previewMode = !this.previewMode;
  }

 // In your editor.component.ts
async downloadPDF(): Promise<void> {
 
  try {
    // Get the element ID based on selected template
    const elementId = 'resume-content'; // This is the ID of your template container
    
    // Generate PDF with template design preserved
    await this.pdfService.generatePDF(elementId, `Resume_${Date.now()}.pdf`);
  
  } catch (error) {
  
    console.error('PDF generation error:', error);
  }
}

// Optional: Open in new window instead of download
async previewPDF(): Promise<void> {
 
  try {
    const elementId = 'resume-content';
    await this.pdfService.openPDFInNewWindow(elementId);
  } catch (error) {
    
    console.error('PDF preview error:', error);
  }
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

  // Add these methods to your component class

// Skills update methods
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

// Project technologies update
updateProjectTechnologies(index: number, value: string) {
  const technologies = value.split(',').map(s => s.trim()).filter(s => s);
  const projectControl = this.projectsArray.at(index);
  if (projectControl) {
    projectControl.patchValue({ technologies });
  }
}

// Interests update
updateInterests(value: string) {
  const interests = value.split(',').map(s => s.trim()).filter(s => s);
  this.resumeForm.patchValue({ interests });
}
}