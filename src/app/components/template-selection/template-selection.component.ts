import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-template-selection',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './template-selection.component.html',
  styleUrls: ['./template-selection.component.scss']
})
export class TemplateSelectionComponent implements OnInit {
  selectedTemplate: number | null = null;
  isLoading = false;
  
  templates = [
    {
      id: 1,
      name: 'Modern Professional',
      category: 'Professional',
      image: 'assets/templates/template1.jpg',
      isPremium: false,
      tags: ['ATS-Friendly', 'Clean', 'Modern']
    },
    {
      id: 2,
      name: 'Creative Designer',
      category: 'Creative',
      image: 'assets/templates/template2.jpg',
      isPremium: true,
      tags: ['Creative', 'Colorful', '2025']
    },
    {
      id: 3,
      name: 'Minimal Clean',
      category: 'Minimal',
      image: 'assets/templates/template3.jpg',
      isPremium: false,
      tags: ['Simple', 'Clean', 'Minimal']
    },
    {
      id: 4,
      name: 'Tech Savvy',
      category: 'Tech',
      image: 'assets/templates/template4.jpg',
      isPremium: true,
      tags: ['Tech', 'Developer', 'Modern']
    },
    {
      id: 5,
      name: 'Executive Elite',
      category: 'Executive',
      image: 'assets/templates/template5.jpg',
      isPremium: true,
      tags: ['Executive', 'Professional', 'Premium']
    },
    {
      id: 6,
      name: 'Developer Focus',
      category: 'Tech',
      image: 'assets/templates/template6.jpg',
      isPremium: false,
      tags: ['Developer', 'Tech', 'GitHub']
    },
    {
      id: 7,
      name: 'Gradient Modern',
      category: 'Creative',
      image: 'assets/templates/template7.jpg',
      isPremium: true,
      tags: ['Gradient', 'Modern', 'Trendy']
    },
    {
      id: 8,
      name: 'Two Column Pro',
      category: 'Professional',
      image: 'assets/templates/template8.jpg',
      isPremium: false,
      tags: ['Two-Column', 'Classic', 'ATS']
    },
    {
      id: 9,
      name: 'ATS Friendly',
      category: 'ATS',
      image: 'assets/templates/template9.jpg',
      isPremium: false,
      tags: ['ATS', 'Simple', 'Readable']
    },
    {
      id: 10,
      name: 'Creative Portfolio',
      category: 'Creative',
      image: 'assets/templates/template10.jpg',
      isPremium: true,
      tags: ['Portfolio', 'Creative', 'Designer']
    }
  ];

  categories = ['All', 'Professional', 'Creative', 'Minimal', 'Tech', 'Executive', 'ATS'];
  selectedCategory = 'All';
  filteredTemplates = this.templates;

  constructor(private router: Router) {}

  ngOnInit() {
    // Check if coming from upload
    const isUploaded = localStorage.getItem('resumeUploaded');
    if (isUploaded) {
      // Show toast or notification
    }
  }

  filterByCategory(category: string) {
    this.selectedCategory = category;
    if (category === 'All') {
      this.filteredTemplates = this.templates;
    } else {
      this.filteredTemplates = this.templates.filter(t => t.category === category);
    }
  }

  selectTemplate(templateId: number) {
    this.selectedTemplate = templateId;
  }

  // Add this getter method
  getSelectedTemplateName(): string {
    const template = this.templates.find(t => t.id === this.selectedTemplate);
    return template ? template.name : '';
  }

  proceedWithTemplate() {
    if (this.selectedTemplate) {
      this.isLoading = true;
      localStorage.setItem('selectedTemplate', this.selectedTemplate.toString());
      
      setTimeout(() => {
        this.router.navigate(['/editor']);
      }, 500);
    }
  }

  goBack() {
    this.router.navigate(['/']);
  }
}