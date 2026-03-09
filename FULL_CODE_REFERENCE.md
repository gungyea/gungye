# 🎓 MeetHub - 전체 코드 레퍼런스

> **학교 전용 익명 Q&A 멘토링 플랫폼**  
> React + TypeScript + Vite + Tailwind CSS + Supabase

---

## 📁 프로젝트 구조

```
MeetHub/
├── public/
│   ├── logo.png          ← 학교 로고 이미지를 여기에 저장!
│   └── README.md
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── ActivityPanel.tsx
│   │   │   ├── AdminPanel.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Logo.tsx
│   │   │   ├── NotificationPanel.tsx
│   │   │   ├── QuestionDetail.tsx
│   │   │   ├── QuestionForm.tsx
│   │   │   ├── QuestionList.tsx
│   │   │   ├── SettingsPanel.tsx
│   │   │   └── ui/              ← UI 컴포넌트 라이브러리
│   │   ├── types/
│   │   │   └── index.ts         ← 타입 정의
│   │   ├── utils/
│   │   │   └── storage.ts       ← Supabase API 통신
│   │   └── App.tsx              ← 메인 앱
│   ├── styles/
│   │   ├── index.css
│   │   ├── fonts.css
│   │   ├── tailwind.css
│   │   └── theme.css
│   └── main.tsx
├── supabase/
│   └── functions/
│       └── server/
│           ├── index.tsx         ← Hono 서버 (백엔드 API)
│           └── kv_store.tsx      ← KV 데이터베이스 유틸리티
├── utils/
│   └── supabase/
│       └── info.tsx              ← Supabase 연결 정보
├── package.json
├── index.html
└── vite.config.ts
```

---

## 🔧 기술 스택

### Frontend
- **React 18.3.1** - UI 라이브러리
- **TypeScript** - 타입 안전성
- **Vite 6.3.5** - 빌드 도구
- **Tailwind CSS 4.1.12** - 스타일링
- **Radix UI** - 접근성 좋은 UI 컴포넌트
- **Lucide React** - 아이콘

### Backend
- **Supabase** - 데이터베이스 & 호스팅
- **Hono** - Edge Functions 웹 서버
- **Deno** - 서버 런타임

---

## 📦 핵심 기능

1. ✅ **완전 익명 질문/답변 시스템**
2. ✅ **닉네임 기반 로그인** (비밀번호 없음)
3. ✅ **실시간 자동 새로고침** (5초마다)
4. ✅ **카테고리 & 태그 시스템**
5. ✅ **답변 채택 & 좋아요**
6. ✅ **알림 시스템**
7. ✅ **활동 기록 추적**
8. ✅ **관리자 패널**
9. ✅ **유저 랭킹**
10. ✅ **다크 모드 지원**

---

## 📄 주요 파일별 코드

### 1️⃣ `/src/app/App.tsx` - 메인 앱

\`\`\`typescript
import React, { useState, useEffect } from 'react';
import { User, Question } from './types';
import { getCurrentUser, setCurrentUser, getQuestions, getNotifications, getQuestionById } from './utils/storage';
import { Login } from './components/Login';
import { Header } from './components/Header';
import { QuestionList } from './components/QuestionList';
import { QuestionDetail } from './components/QuestionDetail';
import { QuestionForm } from './components/QuestionForm';
import { NotificationPanel } from './components/NotificationPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { ActivityPanel } from './components/ActivityPanel';
import { AdminPanel } from './components/AdminPanel';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Plus } from 'lucide-react';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [isCreatingQuestion, setIsCreatingQuestion] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('questions');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUserState(user);
    loadQuestions();
    
    // 5초마다 질문 목록 자동 새로고침 (실시간 업데이트)
    const intervalId = setInterval(() => {
      loadQuestions();
      if (user) {
        updateUnreadCount();
      }
    }, 5000);
    
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (currentUser) {
      updateUnreadCount();
    }
  }, [currentUser, showNotifications]);

  const loadQuestions = async () => {
    const allQuestions = await getQuestions();
    setQuestions(allQuestions);
  };

  const updateUnreadCount = async () => {
    if (currentUser) {
      const notifications = await getNotifications(currentUser.id);
      const unread = notifications.filter(n => !n.isRead).length;
      setUnreadCount(unread);
    }
  };

  const handleLogin = (user: User) => {
    setCurrentUserState(user);
    loadQuestions();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentUserState(null);
    setSelectedQuestion(null);
    setIsCreatingQuestion(false);
    setActiveTab('questions');
  };

  const handleSelectQuestion = (question: Question) => {
    setSelectedQuestion(question);
    setIsCreatingQuestion(false);
    setActiveTab('questions');
  };

  const handleSelectQuestionById = async (questionId: string) => {
    const question = await getQuestionById(questionId);
    if (question) {
      handleSelectQuestion(question);
    }
  };

  const handleQuestionSuccess = () => {
    setIsCreatingQuestion(false);
    loadQuestions();
    setActiveTab('questions');
  };

  const handleQuestionUpdate = async () => {
    await loadQuestions();
    if (selectedQuestion) {
      const updated = await getQuestionById(selectedQuestion.id);
      if (updated) {
        setSelectedQuestion(updated);
      }
    }
  };

  const handleUserUpdate = (user: User) => {
    setCurrentUserState(user);
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        currentUser={currentUser}
        unreadCount={unreadCount}
        onLogout={handleLogout}
        onShowNotifications={() => setShowNotifications(true)}
        onShowSettings={() => setShowSettings(true)}
      />

      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className={\`grid w-full \${currentUser?.isAdmin === true ? 'grid-cols-3' : 'grid-cols-2'} bg-white border border-indigo-200\`}>
            <TabsTrigger value="questions" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">질문 게시판</TabsTrigger>
            <TabsTrigger value="activity" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">내 활동</TabsTrigger>
            {currentUser?.isAdmin === true && (
              <TabsTrigger value="admin" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">관리자</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="questions" className="space-y-4 mt-4">
            {!selectedQuestion && !isCreatingQuestion && (
              <>
                <div className="flex justify-between items-center">
                  <h2>질문 목록</h2>
                  <Button onClick={() => setIsCreatingQuestion(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    질문 작성
                  </Button>
                </div>
                <QuestionList
                  questions={questions}
                  onSelectQuestion={handleSelectQuestion}
                  currentUser={currentUser}
                />
              </>
            )}

            {isCreatingQuestion && (
              <>
                <h2>새 질문 작성</h2>
                <QuestionForm
                  currentUser={currentUser}
                  onSuccess={handleQuestionSuccess}
                  onCancel={() => setIsCreatingQuestion(false)}
                />
              </>
            )}

            {selectedQuestion && !isCreatingQuestion && (
              <QuestionDetail
                question={selectedQuestion}
                currentUser={currentUser}
                onBack={() => setSelectedQuestion(null)}
                onQuestionUpdate={handleQuestionUpdate}
              />
            )}
          </TabsContent>

          <TabsContent value="activity" className="mt-4">
            <ActivityPanel user={currentUser} />
          </TabsContent>

          {currentUser?.isAdmin === true && (
            <TabsContent value="admin" className="mt-4">
              <AdminPanel currentUser={currentUser} />
            </TabsContent>
          )}
        </Tabs>
      </main>

      {showNotifications && (
        <NotificationPanel
          user={currentUser}
          onClose={() => {
            setShowNotifications(false);
            updateUnreadCount();
          }}
          onSelectQuestion={handleSelectQuestionById}
        />
      )}

      {showSettings && (
        <SettingsPanel
          user={currentUser}
          onClose={() => setShowSettings(false)}
          onUpdate={handleUserUpdate}
        />
      )}

      <Toaster />
    </div>
  );
}
\`\`\`

---

### 2️⃣ `/src/app/types/index.ts` - 타입 정의

\`\`\`typescript
// 데이터 타입 정의

export type Category = 'AP' | '공학' | '대회' | '학교생활' | '진로' | '동아리' | '기타';

export interface User {
  id: string;
  nickname: string;
  interestedTags: string[];
  createdAt: string;
  isAdmin?: boolean; // 관리자 여부
}

export interface Question {
  id: string;
  title: string;
  content: string;
  category: Category;
  tags: string[];
  authorId: string | null; // null이면 익명
  views: number;
  createdAt: string;
}

export interface Answer {
  id: string;
  questionId: string;
  content: string;
  authorId: string | null; // null이면 익명 (하위 호환성 유지)
  isAnonymous?: boolean; // 익명 표시 여부 (새로운 필드)
  likes: number;
  likedBy: string[]; // 좋아요 누른 유저 ID 목록
  isAccepted: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  questionId: string;
  questionTitle: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  type: 'question' | 'answer' | 'accepted'; // 'like_received' 제거
  questionId: string;
  answerId?: string;
  createdAt: string;
}
\`\`\`

---

### 3️⃣ `/src/app/utils/storage.ts` - Supabase API 통신

\`\`\`typescript
// Supabase API 기반 스토리지 유틸리티

import { User, Question, Answer, Notification, ActivityLog } from '../types';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

const API_BASE = \`https://\${projectId}.supabase.co/functions/v1/make-server-b108d253\`;
const headers = {
  'Content-Type': 'application/json',
  'Authorization': \`Bearer \${publicAnonKey}\`,
};

// ============ 현재 로그인 유저 (localStorage 사용) ============
export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem('currentUser');
  return data ? JSON.parse(data) : null;
};

export const setCurrentUser = (user: User | null): void => {
  if (user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
  } else {
    localStorage.removeItem('currentUser');
  }
};

// ============ 유저 관리 (온라인) ============
export const getUsers = async (): Promise<User[]> => {
  try {
    const response = await fetch(\`\${API_BASE}/users\`, { headers });
    const data = await response.json();
    return data.users || [];
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
};

export const findUserByNickname = async (nickname: string): Promise<User | undefined> => {
  try {
    const response = await fetch(\`\${API_BASE}/users/by-nickname/\${encodeURIComponent(nickname)}\`, {
      headers,
    });
    const data = await response.json();
    return data.user || undefined;
  } catch (error) {
    console.error('Error finding user by nickname:', error);
    return undefined;
  }
};

export const saveUser = async (user: User): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/users\`, {
      method: 'POST',
      headers,
      body: JSON.stringify(user),
    });
  } catch (error) {
    console.error('Error saving user:', error);
  }
};

// ============ 질문 관리 (온라인) ============
export const getQuestions = async (): Promise<Question[]> => {
  try {
    const response = await fetch(\`\${API_BASE}/questions\`, { headers });
    const data = await response.json();
    return data.questions || [];
  } catch (error) {
    console.error('Error getting questions:', error);
    return [];
  }
};

export const saveQuestion = async (question: Question): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/questions\`, {
      method: 'POST',
      headers,
      body: JSON.stringify(question),
    });
  } catch (error) {
    console.error('Error saving question:', error);
  }
};

export const updateQuestion = async (question: Question): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/questions/\${question.id}\`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(question),
    });
  } catch (error) {
    console.error('Error updating question:', error);
  }
};

export const getQuestionById = async (id: string): Promise<Question | undefined> => {
  try {
    const response = await fetch(\`\${API_BASE}/questions/\${id}\`, { headers });
    const data = await response.json();
    return data.question || undefined;
  } catch (error) {
    console.error('Error getting question by id:', error);
    return undefined;
  }
};

// ============ 답변 관리 (온라인) ============
export const getAnswersByQuestionId = async (questionId: string): Promise<Answer[]> => {
  try {
    const response = await fetch(\`\${API_BASE}/answers/by-question/\${questionId}\`, { headers });
    const data = await response.json();
    return data.answers || [];
  } catch (error) {
    console.error('Error getting answers:', error);
    return [];
  }
};

export const saveAnswer = async (answer: Answer): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/answers\`, {
      method: 'POST',
      headers,
      body: JSON.stringify(answer),
    });
  } catch (error) {
    console.error('Error saving answer:', error);
  }
};

export const updateAnswer = async (answer: Answer): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/answers/\${answer.id}\`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(answer),
    });
  } catch (error) {
    console.error('Error updating answer:', error);
  }
};

export const getAllAnswers = async (): Promise<Answer[]> => {
  try {
    const response = await fetch(\`\${API_BASE}/answers/all\`, { headers });
    const data = await response.json();
    return data.answers || [];
  } catch (error) {
    console.error('Error getting all answers:', error);
    return [];
  }
};

// ============ 알림 관리 (온라인) ============
export const getNotifications = async (userId: string): Promise<Notification[]> => {
  try {
    const response = await fetch(\`\${API_BASE}/notifications/by-user/\${userId}\`, { headers });
    const data = await response.json();
    return data.notifications || [];
  } catch (error) {
    console.error('Error getting notifications:', error);
    return [];
  }
};

export const saveNotification = async (notification: Notification): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/notifications\`, {
      method: 'POST',
      headers,
      body: JSON.stringify(notification),
    });
  } catch (error) {
    console.error('Error saving notification:', error);
  }
};

export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/notifications/\${notificationId}/read\`, {
      method: 'PUT',
      headers,
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
  }
};

export const markAllNotificationsAsRead = async (userId: string): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/notifications/user/\${userId}/read-all\`, {
      method: 'PUT',
      headers,
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
  }
};

// ============ 활동 로그 관리 (온라인) ============
export const getActivityLogs = async (userId: string): Promise<ActivityLog[]> => {
  try {
    const response = await fetch(\`\${API_BASE}/activity-logs/by-user/\${userId}\`, { headers });
    const data = await response.json();
    return data.logs || [];
  } catch (error) {
    console.error('Error getting activity logs:', error);
    return [];
  }
};

export const saveActivityLog = async (log: ActivityLog): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/activity-logs\`, {
      method: 'POST',
      headers,
      body: JSON.stringify(log),
    });
  } catch (error) {
    console.error('Error saving activity log:', error);
  }
};

// ============ 관리자 기능 ============
export const getAllUsers = async (): Promise<User[]> => {
  return getUsers();
};

export const getAllActivityLogs = async (): Promise<ActivityLog[]> => {
  try {
    const response = await fetch(\`\${API_BASE}/activity-logs/all\`, { headers });
    const data = await response.json();
    return data.logs || [];
  } catch (error) {
    console.error('Error getting all activity logs:', error);
    return [];
  }
};

export const deleteQuestion = async (questionId: string): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/questions/\${questionId}\`, {
      method: 'DELETE',
      headers,
    });
  } catch (error) {
    console.error('Error deleting question:', error);
    throw error;
  }
};

export const deleteAnswer = async (answerId: string): Promise<void> => {
  try {
    await fetch(\`\${API_BASE}/answers/\${answerId}\`, {
      method: 'DELETE',
      headers,
    });
  } catch (error) {
    console.error('Error deleting answer:', error);
    throw error;
  }
};
\`\`\`

---

### 4️⃣ `/supabase/functions/server/index.tsx` - 백엔드 서버

\`\`\`typescript
import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-b108d253/health", (c) => {
  return c.json({ status: "ok" });
});

// ============ 유저 관리 ============
app.get("/make-server-b108d253/users", async (c) => {
  try {
    const allData = await kv.getByPrefix("user_");
    // user_nickname_ 키는 제외하고 실제 유저 객체만 필터링
    const users = allData.filter((item: any) => {
      return item && typeof item === 'object' && item.nickname && item.id;
    });
    return c.json({ users });
  } catch (error) {
    console.error("Error getting users:", error);
    return c.json({ error: "Failed to get users" }, 500);
  }
});

app.post("/make-server-b108d253/users", async (c) => {
  try {
    const user = await c.req.json();
    await kv.set(\`user_\${user.id}\`, user);
    await kv.set(\`user_nickname_\${user.nickname}\`, user.id);
    return c.json({ success: true, user });
  } catch (error) {
    console.error("Error creating user:", error);
    return c.json({ error: "Failed to create user" }, 500);
  }
});

app.get("/make-server-b108d253/users/by-nickname/:nickname", async (c) => {
  try {
    const nickname = c.req.param("nickname");
    const userId = await kv.get(\`user_nickname_\${nickname}\`);
    if (!userId) {
      return c.json({ user: null });
    }
    const user = await kv.get(\`user_\${userId}\`);
    return c.json({ user });
  } catch (error) {
    console.error("Error finding user by nickname:", error);
    return c.json({ error: "Failed to find user" }, 500);
  }
});

app.get("/make-server-b108d253/users/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const user = await kv.get(\`user_\${id}\`);
    return c.json({ user });
  } catch (error) {
    console.error("Error getting user:", error);
    return c.json({ error: "Failed to get user" }, 500);
  }
});

// ============ 질문 관리 ============
app.get("/make-server-b108d253/questions", async (c) => {
  try {
    const questions = await kv.getByPrefix("question_");
    // 최신순 정렬
    questions.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return c.json({ questions });
  } catch (error) {
    console.error("Error getting questions:", error);
    return c.json({ error: "Failed to get questions" }, 500);
  }
});

app.post("/make-server-b108d253/questions", async (c) => {
  try {
    const question = await c.req.json();
    await kv.set(\`question_\${question.id}\`, question);
    return c.json({ success: true, question });
  } catch (error) {
    console.error("Error creating question:", error);
    return c.json({ error: "Failed to create question" }, 500);
  }
});

app.put("/make-server-b108d253/questions/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const question = await c.req.json();
    await kv.set(\`question_\${id}\`, question);
    return c.json({ success: true, question });
  } catch (error) {
    console.error("Error updating question:", error);
    return c.json({ error: "Failed to update question" }, 500);
  }
});

app.get("/make-server-b108d253/questions/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const question = await kv.get(\`question_\${id}\`);
    return c.json({ question: question || null });
  } catch (error) {
    console.error("Error getting question:", error);
    return c.json({ question: null, error: "Failed to get question" }, 200);
  }
});

app.delete("/make-server-b108d253/questions/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(\`question_\${id}\`);
    
    // 해당 질문의 답변도 삭제
    const allAnswers = await kv.getByPrefix("answer_");
    const questionAnswers = allAnswers.filter((a: any) => a.questionId === id);
    for (const answer of questionAnswers) {
      await kv.del(\`answer_\${answer.id}\`);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting question:", error);
    return c.json({ error: "Failed to delete question" }, 500);
  }
});

// ============ 답변 관리 ============
app.get("/make-server-b108d253/answers/all", async (c) => {
  try {
    const allAnswers = await kv.getByPrefix("answer_");
    return c.json({ answers: allAnswers });
  } catch (error) {
    console.error("Error getting all answers:", error);
    return c.json({ error: "Failed to get all answers" }, 500);
  }
});

app.get("/make-server-b108d253/answers/by-question/:questionId", async (c) => {
  try {
    const questionId = c.req.param("questionId");
    const allAnswers = await kv.getByPrefix("answer_");
    const answers = allAnswers.filter((a: any) => a.questionId === questionId);
    return c.json({ answers });
  } catch (error) {
    console.error("Error getting answers:", error);
    return c.json({ error: "Failed to get answers" }, 500);
  }
});

app.post("/make-server-b108d253/answers", async (c) => {
  try {
    const answer = await c.req.json();
    await kv.set(\`answer_\${answer.id}\`, answer);
    return c.json({ success: true, answer });
  } catch (error) {
    console.error("Error creating answer:", error);
    return c.json({ error: "Failed to create answer" }, 500);
  }
});

app.put("/make-server-b108d253/answers/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const answer = await c.req.json();
    await kv.set(\`answer_\${id}\`, answer);
    return c.json({ success: true, answer });
  } catch (error) {
    console.error("Error updating answer:", error);
    return c.json({ error: "Failed to update answer" }, 500);
  }
});

app.delete("/make-server-b108d253/answers/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(\`answer_\${id}\`);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting answer:", error);
    return c.json({ error: "Failed to delete answer" }, 500);
  }
});

// ============ 알림 관리 ============
app.get("/make-server-b108d253/notifications/by-user/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");
    const allNotifications = await kv.getByPrefix("notification_");
    const notifications = allNotifications.filter((n: any) => n.userId === userId);
    // 최신순 정렬
    notifications.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return c.json({ notifications });
  } catch (error) {
    console.error("Error getting notifications:", error);
    return c.json({ error: "Failed to get notifications" }, 500);
  }
});

app.post("/make-server-b108d253/notifications", async (c) => {
  try {
    const notification = await c.req.json();
    await kv.set(\`notification_\${notification.id}\`, notification);
    return c.json({ success: true, notification });
  } catch (error) {
    console.error("Error creating notification:", error);
    return c.json({ error: "Failed to create notification" }, 500);
  }
});

app.put("/make-server-b108d253/notifications/:id/read", async (c) => {
  try {
    const id = c.req.param("id");
    const notification = await kv.get(\`notification_\${id}\`);
    if (notification) {
      notification.isRead = true;
      await kv.set(\`notification_\${id}\`, notification);
    }
    return c.json({ success: true });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    return c.json({ error: "Failed to mark notification as read" }, 500);
  }
});

app.put("/make-server-b108d253/notifications/user/:userId/read-all", async (c) => {
  try {
    const userId = c.req.param("userId");
    const allNotifications = await kv.getByPrefix("notification_");
    const userNotifications = allNotifications.filter((n: any) => n.userId === userId);
    
    for (const notification of userNotifications) {
      notification.isRead = true;
      await kv.set(\`notification_\${notification.id}\`, notification);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    return c.json({ error: "Failed to mark all notifications as read" }, 500);
  }
});

// ============ 활동 로그 관리 ============
app.get("/make-server-b108d253/activity-logs/by-user/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");
    const allLogs = await kv.getByPrefix("activitylog_");
    const logs = allLogs.filter((log: any) => log.userId === userId);
    // 최신순 정렬
    logs.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return c.json({ logs });
  } catch (error) {
    console.error("Error getting activity logs:", error);
    return c.json({ error: "Failed to get activity logs" }, 500);
  }
});

app.get("/make-server-b108d253/activity-logs/all", async (c) => {
  try {
    const allLogs = await kv.getByPrefix("activitylog_");
    // 최신순 정렬
    allLogs.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return c.json({ logs: allLogs });
  } catch (error) {
    console.error("Error getting all activity logs:", error);
    return c.json({ error: "Failed to get all activity logs" }, 500);
  }
});

app.post("/make-server-b108d253/activity-logs", async (c) => {
  try {
    const log = await c.req.json();
    await kv.set(\`activitylog_\${log.id}\`, log);
    return c.json({ success: true, log });
  } catch (error) {
    console.error("Error creating activity log:", error);
    return c.json({ error: "Failed to create activity log" }, 500);
  }
});

Deno.serve(app.fetch);
\`\`\`

---

### 5️⃣ `/src/app/components/Logo.tsx` - 로고 컴포넌트

\`\`\`typescript
import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 32, className = '' }: LogoProps) {
  return (
    <img 
      src="/logo.png" 
      alt="Milton International School Logo"
      width={size}
      height={size}
      className={className}
      style={{ objectFit: 'contain' }}
    />
  );
}
\`\`\`

**⚠️ 중요:** `/public/logo.png` 파일에 학교 로고 이미지를 넣으세요!

---

### 6️⃣ `/package.json` - 의존성 패키지

\`\`\`json
{
  "name": "@figma/my-make-file",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  },
  "dependencies": {
    "@radix-ui/react-accordion": "1.2.3",
    "@radix-ui/react-alert-dialog": "1.1.6",
    "@radix-ui/react-tabs": "1.1.3",
    "lucide-react": "0.487.0",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "sonner": "2.0.3",
    "tailwind-merge": "3.2.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "4.1.12",
    "@vitejs/plugin-react": "4.7.0",
    "tailwindcss": "4.1.12",
    "vite": "6.3.5"
  }
}
\`\`\`

---

## 🚀 실행 방법

### 1. 프로젝트 설치
\`\`\`bash
npm install
\`\`\`

### 2. 로고 이미지 추가
\`\`\`
/public/logo.png 파일에 학교 로고 이미지 저장
\`\`\`

### 3. 개발 서버 실행
\`\`\`bash
npm run dev
\`\`\`

### 4. 빌드
\`\`\`bash
npm run build
\`\`\`

---

## 🎨 디자인 시스템

### 컬러 팔레트 (남색 테마)
- **Primary**: Indigo (600, 700, 800)
- **Background**: Slate (50, 100)
- **Success**: Green (600)
- **Error**: Red (600)
- **Warning**: Amber (500)

### 주요 UI 컴포넌트
- Button
- Card
- Dialog
- Tabs
- Badge
- Input
- Textarea
- Select

---

## 📊 데이터 흐름

1. **Frontend (React)** → 2. **API Request** → 3. **Supabase Edge Function (Hono)** → 4. **KV Store (Postgres)**

### API 엔드포인트
- \`GET /users\` - 전체 유저 목록
- \`GET /questions\` - 전체 질문 목록
- \`POST /questions\` - 질문 작성
- \`GET /answers/by-question/:id\` - 질문별 답변 목록
- \`POST /answers\` - 답변 작성
- \`PUT /answers/:id\` - 답변 업데이트 (좋아요, 채택)
- \`GET /notifications/by-user/:id\` - 유저별 알림
- \`GET /activity-logs/by-user/:id\` - 유저별 활동 로그

---

## 🔐 중요 정책

### ⚠️ 봉사시간 정책
- **절대 봉사시간을 자동 계산하거나 부여하지 않음**
- 활동 기록만 저장
- 학교 담당 선생님이 수동으로 검토 후 부여

### 🎭 익명성 보장
- 질문/답변 작성 시 익명 선택 가능
- 익명으로 작성한 글은 작성자 정보 숨김
- 본인만 자신의 익명 글 확인 가능

### 👑 관리자 권한
- 질문/답변 삭제
- 전체 유저 활동 로그 조회
- 유저 랭킹 확인

---

## 📝 주요 기능 설명

### 1. 실시간 업데이트
- 5초마다 질문 목록 자동 새로고침
- 알림 개수 실시간 업데이트

### 2. 알림 시스템
- 내 질문에 답변 달림
- 내 답변이 채택됨
- 내 답변에 좋아요 받음

### 3. 활동 로그
- 질문 작성
- 답변 작성
- 답변 채택됨
- (좋아요 받음은 로그에 남지 않음 - 정산 정책에 따라 제거)

### 4. 좋아요 시스템
- 답변에 좋아요 가능
- 중복 좋아요 방지 (likedBy 배열)
- 좋아요는 활동 로그에 기록되지 않음

### 5. 답변 채택
- 질문 작성자만 채택 가능
- 한 질문당 하나의 답변만 채택
- 채택 시 알림 발송

---

## 🛠️ 개발 가이드

### 새 기능 추가 시 체크리스트
1. [ ] 타입 정의 (`/src/app/types/index.ts`)
2. [ ] API 엔드포인트 추가 (`/supabase/functions/server/index.tsx`)
3. [ ] 스토리지 유틸리티 (`/src/app/utils/storage.ts`)
4. [ ] UI 컴포넌트 작성
5. [ ] 테스트

### 코드 스타일
- TypeScript strict 모드
- Tailwind CSS 사용
- Radix UI 컴포넌트 활용
- async/await 패턴

---

## 🐛 디버깅 팁

### 서버 로그 확인
- Supabase Dashboard > Edge Functions > Logs

### 클라이언트 로그
- 브라우저 개발자 도구 > Console

### 일반적인 오류
1. **CORS 오류**: 서버 CORS 설정 확인
2. **401 Unauthorized**: publicAnonKey 확인
3. **404 Not Found**: API 엔드포인트 경로 확인
4. **타입 오류**: types/index.ts 정의 확인

---

## 📦 Git 커밋 가이드

\`\`\`bash
# 1. 변경사항 확인
git status

# 2. 파일 추가
git add .

# 3. 커밋 (의미 있는 메시지 작성)
git commit -m "feat: 질문 작성 기능 추가"

# 4. 푸시
git push origin main
\`\`\`

---

## 🎓 프로젝트 배경

### 문제 정의
- 선후배 간 교류 부족
- 질문하기 어려운 심리적 부담
- 지식 공유 시스템 부재

### 솔루션
- 완전 익명 Q&A 시스템
- 카테고리별 질문 분류
- 활동 기록 추적
- 실시간 알림

### 기대 효과
- 학생 간 지식 공유 활성화
- 멘토링 문화 조성
- 학습 커뮤니티 형성

---

## 📞 문의

프로젝트 관련 문의사항은 학교 담당 선생님께 연락주세요.

---

**마지막 업데이트**: 2024년 12월 25일  
**버전**: 1.0.0  
**제작자**: MeetHub 개발팀
