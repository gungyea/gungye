import React, { useState, useEffect } from 'react';
import { User, Question, Answer, ActivityLog } from '../types';
import { getAllUsers, getQuestions, getAnswersByQuestionId, deleteQuestion, deleteAnswer, getAllActivityLogs, getAllAnswers, deleteUser } from '../utils/storage';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Trash2, Trophy, Users, MessageSquare, Award } from 'lucide-react';
import { toast } from 'sonner';

interface AdminPanelProps {
  currentUser: User;
}

interface UserWithStats {
  user: User;
  questionsCount: number;
  answersCount: number;
  acceptedCount: number;
  likesReceived: number;
  totalScore: number;
}

export function AdminPanel({ currentUser }: AdminPanelProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [userStats, setUserStats] = useState<UserWithStats[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);

  // 관리자 권한 확인
  if (!currentUser.isAdmin) {
    return (
      <div className="flex items-center justify-center py-12">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-center text-red-700 font-semibold">
              🚫 관리자 권한이 필요합니다
            </p>
            <p className="text-center text-red-600 text-sm mt-2">
              이 페이지는 관리자만 접근할 수 있습니다.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedQuestion) {
      loadAnswers(selectedQuestion.id);
    }
  }, [selectedQuestion]);

  const loadData = async () => {
    const allUsers = await getAllUsers();
    const allQuestions = await getQuestions();
    const allLogs = await getAllActivityLogs();
    const allAnswers = await getAllAnswers(); // 모든 답변 데이터 가져오기

    setUsers(allUsers);
    setQuestions(allQuestions);

    // 각 유저의 통계 계산
    const stats: UserWithStats[] = await Promise.all(
      allUsers.map(async (user) => {
        const userLogs = allLogs.filter(log => log.userId === user.id);
        const questionsCount = userLogs.filter(log => log.type === 'question').length;
        const answersCount = userLogs.filter(log => log.type === 'answer').length;
        const acceptedCount = userLogs.filter(log => log.type === 'accepted').length;
        
        // 실제 답변 데이터에서 받은 좋아요 수 계산
        const userAnswers = allAnswers.filter(a => a.authorId === user.id);
        const likesReceived = userAnswers.reduce((sum, answer) => sum + (answer.likes || 0), 0);

        const totalScore = answersCount * 1 + acceptedCount * 5 + likesReceived * 2;

        return {
          user,
          questionsCount,
          answersCount,
          acceptedCount,
          likesReceived,
          totalScore,
        };
      })
    );

    // 점수 순으로 정렬
    stats.sort((a, b) => b.totalScore - a.totalScore);
    setUserStats(stats);
  };

  const loadAnswers = async (questionId: string) => {
    const questionAnswers = await getAnswersByQuestionId(questionId);
    setAnswers(questionAnswers);
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm('정말로 이 질문을 삭제하시겠습니까?')) return;

    try {
      await deleteQuestion(questionId);
      toast.success('질문이 삭제되었습니다.');
      loadData();
      setSelectedQuestion(null);
    } catch (error) {
      console.error('Failed to delete question:', error);
      toast.error('질문 삭제에 실패했습니다.');
    }
  };

  const handleDeleteAnswer = async (answerId: string) => {
    if (!confirm('정말로 이 답변을 삭제하시겠습니까?')) return;

    try {
      await deleteAnswer(answerId);
      toast.success('답변이 삭제되었습니다.');
      if (selectedQuestion) {
        loadAnswers(selectedQuestion.id);
      }
    } catch (error) {
      console.error('Failed to delete answer:', error);
      toast.error('답변 삭제에 실패했습니다.');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('정말로 이 사용자를 삭제하시겠습니까?')) return;

    try {
      await deleteUser(userId);
      toast.success('사용자가 삭제되었습니다.');
      loadData();
    } catch (error) {
      console.error('Failed to delete user:', error);
      toast.error('사용자 삭제에 실패했습니다.');
    }
  };

  const getUserNickname = (userId: string | null) => {
    if (!userId) return '익명';
    const user = users.find(u => u.id === userId);
    return user?.nickname || '알 수 없음';
  };

  const getRankEmoji = (index: number) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `${index + 1}위`;
  };

  return (
    <div className="space-y-6">
      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Card className="border-indigo-100">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <Users className="w-8 h-8 text-indigo-500" />
              <p className="text-2xl text-indigo-900">{users.length}</p>
              <p className="text-sm text-gray-600">전체 사용자</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-indigo-100">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <MessageSquare className="w-8 h-8 text-green-500" />
              <p className="text-2xl text-green-700">{questions.length}</p>
              <p className="text-sm text-gray-600">전체 질문</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-indigo-100">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <Trophy className="w-8 h-8 text-yellow-500" />
              <p className="text-2xl text-yellow-700">{userStats.length}</p>
              <p className="text-sm text-gray-600">활동 중인 유저</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 유저 랭킹 */}
      <Card className="border-indigo-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            유저 랭킹 (관리자 전용)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {userStats.map((stat, index) => (
              <div
                key={stat.user.id}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1">
                  <span className="text-lg font-bold min-w-[50px]">
                    {getRankEmoji(index)}
                  </span>
                  <div>
                    <p className="font-semibold text-gray-900">{stat.user.nickname}</p>
                    <p className="text-xs text-gray-500">
                      질문 {stat.questionsCount} | 답변 {stat.answersCount} | 채택 {stat.acceptedCount} | 좋아요 {stat.likesReceived}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="font-bold text-indigo-600">{stat.totalScore}점</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleDeleteUser(stat.user.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            {userStats.length === 0 && (
              <p className="text-center text-gray-500 py-4">활동 내역이 없습니다.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 질문 목록 */}
      <Card className="border-indigo-100">
        <CardHeader>
          <CardTitle>전체 질문 목록 (작성자 표시)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {questions.map((question) => (
              <div
                key={question.id}
                className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                onClick={() => setSelectedQuestion(question)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{question.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">
                        작성자: <span className="font-semibold text-indigo-600">{getUserNickname(question.authorId)}</span>
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500">
                        {new Date(question.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteQuestion(question.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            {questions.length === 0 && (
              <p className="text-center text-gray-500 py-4">질문이 없습니다.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 선택된 질문의 답변 목록 */}
      {selectedQuestion && (
        <Card className="border-indigo-100">
          <CardHeader>
            <CardTitle>"{selectedQuestion.title}" 답변 목록</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {answers.map((answer) => (
                <div
                  key={answer.id}
                  className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-gray-700">{answer.content}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-gray-500">
                          작성자: <span className="font-semibold text-green-600">{getUserNickname(answer.authorId)}</span>
                        </span>
                        {answer.isAccepted && (
                          <>
                            <span className="text-xs text-gray-400">•</span>
                            <Award className="w-3 h-3 text-yellow-500" />
                            <span className="text-xs text-yellow-600">채택됨</span>
                          </>
                        )}
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">좋아요 {answer.likes}</span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDeleteAnswer(answer.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {answers.length === 0 && (
                <p className="text-center text-gray-500 py-4">답변이 없습니다.</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}