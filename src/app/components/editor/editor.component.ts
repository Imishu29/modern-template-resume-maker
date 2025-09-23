import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { PdfGeneratorService } from '../../services/pdf-generator.service';
import { Template1Component } from '../templates/template1/template1.component';
import { Template2Component } from '../templates/template2/template2.component';
import { Template3Component } from '../templates/template3/template3.component';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    Template1Component,
    Template2Component,
    Template3Component
  ],
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.scss']
})
export class EditorComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  resumeForm!: FormGroup;
  activeSection: string | null = null;
  selectedTemplate: number = 1;
  zoomLevel: number = 100;
  lastSaved: Date | null = null;
  showToast: boolean = false;
  toastMessage: string = '';

  sections = [
    { id: 'personal', icon: '👤', label: 'Personal Info' },
    { id: 'experience', icon: '💼', label: 'Experience' },
    { id: 'education', icon: '🎓', label: 'Education' },
    { id: 'skills', icon: '⚡', label: 'Skills' },
    { id: 'projects', icon: '🚀', label: 'Projects' },
    { id: 'certifications', icon: '🏆', label: 'Certifications' },
    { id: 'awards', icon: '🥇', label: 'Awards' },
    { id: 'languages', icon: '🌐', label: 'Languages' },
    { id: 'interests', icon: '❤️', label: 'Interests' }
  ];

  templates = [
    { id: 1, name: 'Minimal Professional', preview: 'assets/template1.png' },
    { id: 2, name: 'Modern Two Column', preview: 'assets/template2.png' },
    { id: 3, name: 'Executive', preview: 'assets/template3.png' }
  ];

  accentColors = [
    '#000000', '#1a1a1a', '#374151', '#1e40af', '#dc2626', 
    '#059669', '#7c3aed', '#db2777', '#ea580c', '#0891b2'
  ];

  constructor(
    private fb: FormBuilder,
    private pdfService: PdfGeneratorService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadSavedData();
    this.setupAutoSave();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initializeForm(): void {
    this.resumeForm = this.fb.group({
      personalInfo: this.fb.group({
        fullName: ['', Validators.required],
        title: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', Validators.required],
        location: [''],
        linkedin: [''],
        github: [''],
        portfolio: [''],
        summary: ['']
      }),
      experience: this.fb.array([]),
      education: this.fb.array([]),
      skills: this.fb.group({
        languages: [''],
        frontend: [''],
        backend: [''],
        databases: [''],
        cloud: [''],
        tools: [''],
        soft: ['']
      }),
      projects: this.fb.array([]),
      certifications: this.fb.array([]),
      awards: this.fb.array([]),
      languages: this.fb.array([]),
      interests: [''],
      settings: this.fb.group({
        theme: ['minimal'],
        fontFamily: ["'Inter', sans-serif"],
        fontSize: ['medium'],
        accentColor: ['#000000']
      })
    });
  }

  setupAutoSave(): void {
    this.resumeForm.valueChanges
      .pipe(
        debounceTime(2000),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.saveToLocalStorage();
      });
  }

  saveToLocalStorage(): void {
    const data = this.resumeForm.value;
    localStorage.setItem('resumeData', JSON.stringify(data));
    localStorage.setItem('selectedTemplate', this.selectedTemplate.toString());
    this.lastSaved = new Date();
    this.displayToast('Auto-saved');
  }

  loadSavedData(): void {
    const savedData = localStorage.getItem('resumeData');
    const savedTemplate = localStorage.getItem('selectedTemplate');
    
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        this.patchFormData(data);
        this.lastSaved = new Date();
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    }
    
    if (savedTemplate) {
      this.selectedTemplate = parseInt(savedTemplate, 10);
    }
  }

  patchFormData(data: any): void {
    // Patch simple fields
    if (data.personalInfo) {
      this.resumeForm.patchValue({ personalInfo: data.personalInfo });
    }
    if (data.skills) {
      this.resumeForm.patchValue({ skills: data.skills });
    }
    if (data.interests) {
      this.resumeForm.patchValue({ interests: data.interests });
    }
    if (data.settings) {
      this.resumeForm.patchValue({ settings: data.settings });
    }

    // Patch form arrays
    this.patchFormArray('experience', data.experience);
    this.patchFormArray('education', data.education);
    this.patchFormArray('projects', data.projects);
    this.patchFormArray('certifications', data.certifications);
    this.patchFormArray('awards', data.awards);
    this.patchFormArray('languages', data.languages);
  }

  patchFormArray(arrayName: string, data: any[]): void {
    if (!data || !Array.isArray(data)) return;
    
    const formArray = this.resumeForm.get(arrayName) as FormArray;
    formArray.clear();
    
    data.forEach(item => {
      switch(arrayName) {
        case 'experience':
          formArray.push(this.createExperienceForm(item));
          break;
        case 'education':
          formArray.push(this.createEducationForm(item));
          break;
        case 'projects':
          formArray.push(this.createProjectForm(item));
          break;
        case 'certifications':
          formArray.push(this.createCertificationForm(item));
          break;
        case 'awards':
          formArray.push(this.createAwardForm(item));
          break;
        case 'languages':
          formArray.push(this.createLanguageForm(item));
          break;
      }
    });
  }

  // Form Array Getters
  get experienceArray(): FormArray {
    return this.resumeForm.get('experience') as FormArray;
  }

  get educationArray(): FormArray {
    return this.resumeForm.get('education') as FormArray;
  }

  get projectsArray(): FormArray {
    return this.resumeForm.get('projects') as FormArray;
  }

  get certificationsArray(): FormArray {
    return this.resumeForm.get('certifications') as FormArray;
  }

  get awardsArray(): FormArray {
    return this.resumeForm.get('awards') as FormArray;
  }

  get languagesArray(): FormArray {
    return this.resumeForm.get('languages') as FormArray;
  }

  // Create Form Groups
  createExperienceForm(data?: any): FormGroup {
    return this.fb.group({
      jobTitle: [data?.jobTitle || '', Validators.required],
      company: [data?.company || '', Validators.required],
      location: [data?.location || ''],
      employmentType: [data?.employmentType || 'full-time'],
      startDate: [data?.startDate || ''],
      endDate: [data?.endDate || ''],
      current: [data?.current || false],
      description: [data?.description || '']
    });
  }

  createEducationForm(data?: any): FormGroup {
    return this.fb.group({
      degree: [data?.degree || '', Validators.required],
      field: [data?.field || '', Validators.required],
      institution: [data?.institution || '', Validators.required],
      location: [data?.location || ''],
      startDate: [data?.startDate || ''],
      endDate: [data?.endDate || ''],
      gpa: [data?.gpa || ''],
      honors: [data?.honors || ''],
      coursework: [data?.coursework || '']
    });
  }

  createProjectForm(data?: any): FormGroup {
    return this.fb.group({
      name: [data?.name || '', Validators.required],
      role: [data?.role || ''],
      technologies: [data?.technologies || ''],
      duration: [data?.duration || ''],
      url: [data?.url || ''],
      github: [data?.github || ''],
      description: [data?.description || '']
    });
  }

  createCertificationForm(data?: any): FormGroup {
    return this.fb.group({
      name: [data?.name || '', Validators.required],
      issuer: [data?.issuer || '', Validators.required],
      issueDate: [data?.issueDate || ''],
      expiryDate: [data?.expiryDate || ''],
      credentialId: [data?.credentialId || ''],
      credentialUrl: [data?.credentialUrl || '']
    });
  }

  createAwardForm(data?: any): FormGroup {
    return this.fb.group({
      title: [data?.title || '', Validators.required],
      issuer: [data?.issuer || '', Validators.required],
      date: [data?.date || ''],
      description: [data?.description || '']
    });
  }

  createLanguageForm(data?: any): FormGroup {
    return this.fb.group({
      name: [data?.name || '', Validators.required],
      proficiency: [data?.proficiency || 'professional']
    });
  }

  // Add Methods
  addExperience(): void {
    this.experienceArray.push(this.createExperienceForm());
  }

  addEducation(): void {
    this.educationArray.push(this.createEducationForm());
  }

  addProject(): void {
    this.projectsArray.push(this.createProjectForm());
  }

  addCertification(): void {
    this.certificationsArray.push(this.createCertificationForm());
  }

  addAward(): void {
    this.awardsArray.push(this.createAwardForm());
  }

  addLanguage(): void {
    this.languagesArray.push(this.createLanguageForm());
  }

  // Remove Methods
  removeExperience(index: number): void {
    this.experienceArray.removeAt(index);
  }

  removeEducation(index: number): void {
    this.educationArray.removeAt(index);
  }

  removeProject(index: number): void {
    this.projectsArray.removeAt(index);
  }

  removeCertification(index: number): void {
    this.certificationsArray.removeAt(index);
  }

  removeAward(index: number): void {
    this.awardsArray.removeAt(index);
  }

  removeLanguage(index: number): void {
    this.languagesArray.removeAt(index);
  }

  // Modal Methods
  openModal(sectionId: string): void {
    this.activeSection = sectionId;
  }

  closeModal(): void {
    this.activeSection = null;
  }

  closeModalOnBackdrop(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal')) {
      this.closeModal();
    }
  }

  saveAndClose(): void {
    this.saveToLocalStorage();
    this.displayToast('Changes saved successfully');
    this.closeModal();
  }

  getActiveSectionData(): any {
    return this.sections.find(s => s.id === this.activeSection);
  }

  // Zoom Controls
  zoomIn(): void {
    if (this.zoomLevel < 150) {
      this.zoomLevel += 10;
    }
  }

  zoomOut(): void {
    if (this.zoomLevel > 50) {
      this.zoomLevel -= 10;
    }
  }

  // Template Selection
  selectTemplate(id: number): void {
    this.selectedTemplate = id;
    this.saveToLocalStorage();
    this.displayToast(`Template ${id} selected`);
  }

  // Section Completion
  getSectionCompletion(sectionId: string): string {
    switch(sectionId) {
      case 'personal':
        const personal = this.resumeForm.get('personalInfo');
        return personal?.valid ? 'true' : personal?.dirty ? 'partial' : 'false';
      case 'experience':
        return this.experienceArray.length > 0 ? 'true' : 'false';
      case 'education':
        return this.educationArray.length > 0 ? 'true' : 'false';
      case 'skills':
        const skills = this.resumeForm.get('skills')?.value;
        return Object.values(skills).some(v => v) ? 'true' : 'false';
      case 'projects':
        return this.projectsArray.length > 0 ? 'true' : 'false';
      case 'certifications':
        return this.certificationsArray.length > 0 ? 'true' : 'false';
      case 'awards':
        return this.awardsArray.length > 0 ? 'true' : 'false';
      case 'languages':
        return this.languagesArray.length > 0 ? 'true' : 'false';
      case 'interests':
        return this.resumeForm.get('interests')?.value ? 'true' : 'false';
      default:
        return 'false';
    }
  }

  // PDF Export
// In your editor.component.ts
async downloadPDF(): Promise<void> {
  this.displayToast('Generating PDF...');
  try {
    // Get the element ID based on selected template
    const elementId = 'resume-content'; // This is the ID of your template container
    
    // Generate PDF with template design preserved
    await this.pdfService.generatePDF(elementId, `Resume_${Date.now()}.pdf`);
    
    this.displayToast('PDF downloaded successfully');
  } catch (error) {
    this.displayToast('Error generating PDF');
    console.error('PDF generation error:', error);
  }
}

// Optional: Open in new window instead of download
async previewPDF(): Promise<void> {
  this.displayToast('Generating preview...');
  try {
    const elementId = 'resume-content';
    await this.pdfService.openPDFInNewWindow(elementId);
  } catch (error) {
    this.displayToast('Error generating preview');
    console.error('PDF preview error:', error);
  }
}

  // Toast Notification
  displayToast(message: string): void {
    this.toastMessage = message;
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }
}