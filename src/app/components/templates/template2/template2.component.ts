import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Resume } from '../../../models/resume.model';

@Component({
  selector: 'app-template2',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './template2.component.html',
  styleUrls: ['./template2.component.scss']
})
export class Template2Component {
  @Input() resumeData!: Resume;

  getSkillLevel(index: number): number {
    // Generate random skill levels for visual appeal
    const levels = [95, 90, 85, 80, 75, 88, 92, 78];
    return levels[index % levels.length];
  }

  getMonthYear(date: string): string {
    if (!date) return '';
    const [year, month] = date.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[parseInt(month) - 1]} ${year}`;
  }
}