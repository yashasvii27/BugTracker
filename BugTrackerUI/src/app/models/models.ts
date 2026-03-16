export interface User {
  userId: number;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  name: string;
  role: string;
  userId: number;
}

export interface Project {
  projectId: number;
  projectName: string;
  description: string;
  createdDate: string;
}

export interface Bug {
  bugId: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  projectId: number;
  projectName: string;
  assignedTo?: number;
  assignedToName?: string;
  createdBy: number;
  createdDate: string;
  comments: Comment[];
  attachments: Attachment[];
}

export interface Comment {
  commentId: number;
  message: string;
  userName: string;
  createdDate: string;
}

export interface Attachment {
  attachmentId: number;
  filePath: string;
  fileName: string;
}

export interface Dashboard {
  total: number;
  open: number;
  inProgress: number;
  fixed: number;
  closed: number;
  critical: number;
  high: number;
  recentBugs: RecentBug[];
  bugsByTester: BugsByTester[];
  testerActivity: TesterActivity[];
}

export interface RecentBug {
  bugId: number;
  title: string;
  status: string;
  priority: string;
  createdDate: string;
  projectName: string;
}

export interface BugsByTester {
  testerName: string;
  testerId: number;
  bugCount: number;
  open: number;
  fixed: number;
  closed: number;
}

export interface TesterActivity {
  bugId: number;
  title: string;
  priority: string;
  status: string;
  createdDate: string;
  testerName: string;
  testerEmail: string;
  projectName: string;
}
