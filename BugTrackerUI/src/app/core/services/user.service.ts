import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../../models/models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private apiUrl = 'http://localhost:5000/api/user';

  constructor(private http: HttpClient) {}

  getUsers() {
    return this.http.get<User[]>(this.apiUrl);
  }

  getDevelopers() {
    return this.http.get<User[]>(`${this.apiUrl}/developers`);
  }

  createUser(data: { name: string; email: string; password: string; role: string }) {
    return this.http.post<User>(this.apiUrl, data);
  }

  updateUser(id: number, data: { name?: string; email?: string; role?: string; password?: string }) {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data);
  }

  deleteUser(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
