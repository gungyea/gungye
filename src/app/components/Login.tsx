import React, { useState } from 'react';
import { User } from '../types';
import { findUserByNickname, saveUser, setCurrentUser } from '../utils/storage';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Logo } from './Logo';

// 정해진 계정 목록 (나중에 20명으로 확장 가능)
const ALLOWED_ACCOUNTS = [
  { username: '전의성', password: '080313', isAdmin: false },
  { username: '이호림', password: '081117', isAdmin: false },
  { username: '관리자', password: 'misqbest', isAdmin: true },
  // 추가 계정 예시 - 실제 사용할 계정으로 변경하세요
  // { username: '학생1', password: 'pass1234', isAdmin: false },
  // { username: '학생2', password: 'pass5678', isAdmin: false },
  // { username: '학생3', password: 'pass9012', isAdmin: false },
  // ... 최대 20명까지 추가 가능
];

interface LoginProps {
  onLogin: (user: User) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username.trim()) {
      setError('아이디를 입력해주세요.');
      return;
    }

    if (!password) {
      setError('비밀번호를 입력해주세요.');
      return;
    }

    setLoading(true);

    try {
      // 정해진 계정 목록에서 확인
      const account = ALLOWED_ACCOUNTS.find(
        acc => acc.username === username.trim() && acc.password === password
      );

      if (!account) {
        setError('아이디 또는 비밀번호가 올바르지 않습니다.');
        setLoading(false);
        return;
      }

      // 기존 유저 찾기 또는 새로 생성
      let user = await findUserByNickname(account.username);
      
      if (!user) {
        // 새 유저 생성
        user = {
          id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          nickname: account.username,
          interestedTags: [],
          createdAt: new Date().toISOString(),
          isAdmin: account.isAdmin,
        };
        await saveUser(user);
      } else {
        // 기존 유저 - isAdmin 상태 업데이트
        user = { ...user, isAdmin: account.isAdmin };
        await saveUser(user);
      }

      setCurrentUser(user);
      onLogin(user);
    } catch (err) {
      setError('로그인 중 오류가 발생했습니다.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-indigo-50 to-blue-100 p-4">
      <Card className="w-full max-w-md shadow-xl border-indigo-100">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <Logo size={64} />
          </div>
          <CardTitle className="text-indigo-900">MeetHub</CardTitle>
          <CardDescription>
            익명으로 질문하고 답변하며 서로 성장하는 공간
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">아이디</Label>
              <Input
                id="username"
                type="text"
                placeholder="아이디를 입력하세요"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                className="w-full border-indigo-200 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                type="password"
                placeholder="비밀번호를 입력하세요"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="w-full border-indigo-200 focus:ring-indigo-500"
              />
            </div>

            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}

            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={loading}>
              {loading ? '로그인 중...' : '로그인'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}