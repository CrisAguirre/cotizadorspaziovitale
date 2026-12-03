import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse } from '../models/interfaces';

export interface FactoryQuestionnaireDoc {
  _id?: string;
  email: string;
  name?: string;
  role?: string;
  answers?: Record<string, string | string[]>;
  sections?: Record<string, string>;
  completed?: boolean;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({ providedIn: 'root' })
export class FactoryQuestionnaireService {
  private apiUrl = `${environment.apiUrl}/factory-questionnaire`;

  constructor(private http: HttpClient) {}

  list(): Observable<ApiResponse<FactoryQuestionnaireDoc[]>> {
    return this.http.get<ApiResponse<FactoryQuestionnaireDoc[]>>(this.apiUrl);
  }

  getByEmail(email: string): Observable<ApiResponse<FactoryQuestionnaireDoc>> {
    return this.http.get<ApiResponse<FactoryQuestionnaireDoc>>(`${this.apiUrl}/${encodeURIComponent(email)}`);
  }

  save(payload: Partial<FactoryQuestionnaireDoc>): Observable<ApiResponse<FactoryQuestionnaireDoc>> {
    return this.http.post<ApiResponse<FactoryQuestionnaireDoc>>(this.apiUrl, payload);
  }
}
