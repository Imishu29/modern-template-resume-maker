import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Resume } from '../../../models/resume.model';

@Component({
  selector: 'app-template1',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './template1.component.html',
  styleUrls: ['./template1.component.scss']
})
export class Template1Component {
  @Input() resumeData!: Resume;
}