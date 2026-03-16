import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Bug, Dashboard } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class BugService {
  private apiUrl = 'http://localhost:5000/api/bug';

  constructor(private http: HttpClient) {}

  getBugs() {
    return this.http.get<Bug[]>(this.apiUrl);
  }

  getBug(id: number) {
    return this.http.get<Bug>(`${this.apiUrl}/${id}`);
  }

  createBug(data: { title: string; description: string; priority: string; projectId: number; assignedTo?: number }) {
    return this.http.post<{ bugId: number; message: string }>(this.apiUrl, data);
  }

  updateStatus(id: number, data: { status: string; assignedTo?: number }) {
    return this.http.put(`${this.apiUrl}/${id}/status`, data);
  }

  deleteBug(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  addComment(id: number, message: string) {
    return this.http.post(`${this.apiUrl}/${id}/comments`, { message });
  }

  getDashboard() {
    return this.http.get<Dashboard>(`${this.apiUrl}/dashboard`);
  }

  uploadFile(id: number, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/${id}/upload`, formData);
  }
}
