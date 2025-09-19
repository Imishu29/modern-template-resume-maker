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

  getMonthYear(date?: string | null): string {
    if (!date) return '';
    const [y, m] = date.split('-');
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const idx = Math.max(0, Math.min(11, (parseInt(m, 10) || 1) - 1));
    return `${months[idx]} ${y}`;
  }
}
