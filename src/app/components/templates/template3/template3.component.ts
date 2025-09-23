import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-template3',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './template3.component.html',
  styleUrls: ['./template3.component.scss']
})
export class Template3Component {
  @Input() resumeData: any;

  // Date formatting
  formatDate(date?: string | null): string {
    if (!date) return '';
    const [year, month] = date.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthIndex = parseInt(month, 10) - 1;
    return `${months[monthIndex]} ${year}`;
  }

  // URL formatting
  formatUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return 'https://' + url;
  }

  // Skills processing
  splitSkills(skills: string | string[]): string[] {
    if (!skills) return [];
    if (Array.isArray(skills)) return skills;
    return skills.split(',').map(s => s.trim()).filter(s => s);
  }

  hasSkills(): boolean {
    const skills = this.resumeData?.skills;
    if (!skills) return false;
    return !!(skills.languages || skills.frontend || skills.backend || 
             skills.databases || skills.cloud || skills.tools || skills.soft);
  }

  // Description formatting
  formatDescription(description: string): string[] {
    if (!description) return [];
    const lines = description.split(/[•\n]/)
      .map(line => line.trim())
      .filter(line => line.length > 0);
    return lines;
  }

  hasMultipleLines(description: string): boolean {
    if (!description) return false;
    return description.includes('•') || description.includes('\n');
  }

  // Employment type formatting
  formatEmploymentType(type: string): string {
    const types: { [key: string]: string } = {
      'full-time': 'Full-time',
      'part-time': 'Part-time',
      'contract': 'Contract',
      'internship': 'Internship'
    };
    return types[type] || type;
  }

  // Language proficiency formatting
  formatProficiency(level: string): string {
    const levels: { [key: string]: string } = {
      'native': 'Native',
      'fluent': 'Fluent',
      'professional': 'Professional',
      'intermediate': 'Intermediate',
      'basic': 'Basic'
    };
    return levels[level] || level;
  }

  // Deprecated - for backward compatibility
  getMonthYear(date?: string | null): string {
    return this.formatDate(date);
  }
}