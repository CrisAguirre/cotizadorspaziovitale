import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { FactoryQuestionnaireService } from '../../services/factory-questionnaire.service';
import {
  FACTORY_SECTIONS, FACTORY_QUESTIONNAIRE, QuestionDef, recommendedAnswers
} from '../../data/factory-questionnaire';

@Component({
  selector: 'app-factory-questionnaire',
  templateUrl: './factory-questionnaire.component.html',
  styleUrls: ['./factory-questionnaire.component.css']
})
export class FactoryQuestionnaireComponent implements OnInit {
  sections = FACTORY_SECTIONS;
  questions = FACTORY_QUESTIONNAIRE;

  answers: Record<string, string | string[]> = recommendedAnswers();
  sectionNotes: Record<string, string> = {};

  userName = '';
  loading = false;
  saving = false;
  saved = false;
  error = '';

  constructor(
    private authService: AuthService,
    private toast: ToastService,
    private service: FactoryQuestionnaireService,
    private router: Router
  ) {}

  get isAdmin(): boolean {
    return this.authService.getUser()?.role === 'admin';
  }

  ngOnInit(): void {
    if (!this.isAdmin) {
      this.toast.error('Acceso restringido', 'Solo el administrador de gerencia puede usar este cuestionario.');
      this.router.navigate(['/settings']);
      return;
    }
    this.userName = this.authService.getUser()?.email || '';
    this.loadExisting();
  }

  questionsFor(sectionKey: string): QuestionDef[] {
    return this.questions.filter((q) => q.section === sectionKey);
  }

  loadExisting(): void {
    this.loading = true;
    this.service.getByEmail(this.userName).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.answers = { ...recommendedAnswers(), ...(res.data.answers || {}) };
          this.sectionNotes = { ...(res.data.sections || {}) };
          this.userName = res.data.email || this.userName;
        }
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  isSelected(q: QuestionDef, value: string): boolean {
    const cur = this.answers[q.id];
    if (q.type === 'single') return cur === value;
    return Array.isArray(cur) && cur.includes(value);
  }

  toggle(q: QuestionDef, value: string): void {
    if (q.type === 'single') {
      this.answers[q.id] = value;
      return;
    }
    const cur = Array.isArray(this.answers[q.id]) ? [...(this.answers[q.id] as string[])] : [];
    const idx = cur.indexOf(value);
    if (idx >= 0) cur.splice(idx, 1);
    else cur.push(value);
    this.answers[q.id] = cur;
  }

  hasRecommended(q: QuestionDef): boolean {
    return q.options.some((o) => o.recommended);
  }

  save(): void {
    this.saving = true;
    this.saved = false;
    this.error = '';
    this.service.save({
      email: this.userName,
      name: this.userName,
      role: this.authService.getUser()?.role || '',
      answers: this.answers,
      sections: this.sectionNotes,
      completed: false
    }).subscribe({
      next: (res) => {
        this.saving = false;
        if (res.success) {
          this.saved = true;
          this.toast.success('Cuestionario guardado', 'La información de fábrica quedó registrada.');
        }
      },
      error: (err) => {
        this.saving = false;
        this.error = err?.error?.message || 'No se pudo guardar.';
        this.toast.error('Error', this.error);
      }
    });
  }
}
