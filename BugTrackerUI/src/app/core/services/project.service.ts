import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Project } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private apiUrl = 'http://localhost:5000/api/project';

  constructor(private http: HttpClient) {}

  getProjects() {
    return this.http.get<Project[]>(this.apiUrl);
  }

  createProject(data: { projectName: string; description: string }) {
    return this.http.post<Project>(this.apiUrl, data);
  }

  updateProject(id: number, data: { projectName: string; description: string }) {
    return this.http.put<Project>(`${this.apiUrl}/${id}`, data);
  }

  deleteProject(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
