import React, { useState, useEffect } from 'react';
import { User, ActivityLog, Answer, Question } from '../types';
import { getActivityLogs, getQuestions, getUsers, getAllAnswers, getAllActivityLogs } from '../utils/storage';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { MessageSquare, MessageCircle, CheckCircle2, ThumbsUp, Trophy, X } from 'lucide-react';

interface ActivityPanelProps {
  user: User;
}

interface UserStats {
  userId: string;
  nickname: string;
  questions: number;
  answers: number;
  accepted: number;
  likesReceived: number;
  totalScore: number;
}

export function ActivityPanel({ user }: ActivityPanelProps) {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [stats, setStats] = useState({
    questions: 0,
    answers: 0,
    accepted: 0,
    likesReceived: 0,
  });
  const [allUserStats, setAllUserStats] = useState<UserStats[]>([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<UserStats | null>(null);
  const [selectedStudentLogs, setSelectedStudentLogs] = useState<ActivityLog[]>([]);
  const [showAllActivities, setShowAllActivities] = useState(false);
  const [allActivities, setAllActivities] = useState<ActivityLog[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]); // 질문 데이터 캐시

  useEffect(() => {
    loadActivityLogs();
    loadAllUserStats();
    loadQuestionsForLogs(); // 질문 데이터 미리 로드
  }, [user.id]);

  const loadQuestionsForLogs = async () => {
    const allQuestions = await getQuestions();
    setQuestions(allQuestions);
  };

  const loadAllUserStats = async () => {
    const users = await getUsers();
    const allAnswers = await getAllAnswers(); // 모든 답변 데이터 가져오기
    
    const statsPromises = users.map(async (u) => {
      const userLogs = await getActivityLogs(u.id);
      const questions = userLogs.filter(l => l.type === 'question').length;
      const answers = userLogs.filter(l => l.type === 'answer').length;
      const accepted = userLogs.filter(l => l.type === 'accepted').length;
      
      // 실제 답변 데이터에서 받은 좋아요 수 계산
      const userAnswers = allAnswers.filter(a => a.authorId === u.id);
      const likesReceived = userAnswers.reduce((sum, answer) => sum + (answer.likes || 0), 0);
      
      // 점수 계산: 답변(1점) + 채택(5점) + 좋아요(2점)
      const totalScore = answers + (accepted * 5) + (likesReceived * 2);
      
      return {
        userId: u.id,
        nickname: u.nickname,
        questions,
        answers,
        accepted,
        likesReceived,
        totalScore,
      };
    });
    
    const allStats = await Promise.all(statsPromises);
    // 점수 순으로 정렬
    allStats.sort((a, b) => b.totalScore - a.totalScore);
    setAllUserStats(allStats);
  };

  const loadActivityLogs = async () => {
    const userLogs = await getActivityLogs(user.id);
    setLogs(userLogs);

    // 통계 계산
    const questions = userLogs.filter(l => l.type === 'question').length;
    const answers = userLogs.filter(l => l.type === 'answer').length;
    const accepted = userLogs.filter(l => l.type === 'accepted').length;
    
    // 실제 답변 데이터에서 받은 좋아요 수 계산
    const allAnswers = await getAllAnswers();
    const userAnswers = allAnswers.filter(a => a.authorId === user.id);
    const likesReceived = userAnswers.reduce((sum, answer) => sum + (answer.likes || 0), 0);

    setStats({ questions, answers, accepted, likesReceived });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getLogDescription = (log: ActivityLog) => {
    const question = questions.find(q => q.id === log.questionId);

    switch (log.type) {
      case 'question':
        return `질문 작성: ${question?.title || '(삭제된 질문)'}`;
      case 'answer':
        return `답변 작성: ${question?.title || '(삭제된 질문)'}`;
      case 'accepted':
        return `답변 채택됨: ${question?.title || '(삭제된 질문)'}`;
      default:
        return '활동';
    }
  };

  const getUserNicknameForLog = (userId: string): string => {
    const user = allUsers.find(u => u.id === userId);
    return user?.nickname || '알 수 없음';
  };

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'question':
        return <MessageSquare className="w-5 h-5 text-blue-500" />;
      case 'answer':
        return <MessageCircle className="w-5 h-5 text-green-500" />;
      case 'accepted':
        return <CheckCircle2 className="w-5 h-5 text-purple-500" />;
      default:
        return null;
    }
  };

  const handleStudentClick = async (student: UserStats) => {
    setSelectedStudent(student);
    const studentLogs = await getActivityLogs(student.userId);
    setSelectedStudentLogs(studentLogs);
  };

  const handleStudentClose = () => {
    setSelectedStudent(null);
    setSelectedStudentLogs([]);
  };

  const loadAllActivities = async () => {
    const allLogs = await getAllActivityLogs();
    setAllActivities(allLogs);
    setAllUsers(await getUsers());
    setQuestions(await getQuestions()); // 질문 데이터 캐시
  };

  return (
    <div className="space-y-4">
      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-indigo-100">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <MessageSquare className="w-8 h-8 text-indigo-500" />
              <p className="text-2xl text-indigo-900">{stats.questions}</p>
              <p className="text-sm text-gray-600">작성한 질문</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-indigo-100">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <MessageCircle className="w-8 h-8 text-green-500" />
              <p className="text-2xl text-green-700">{stats.answers}</p>
              <p className="text-sm text-gray-600">작성한 답변</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-indigo-100">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-purple-500" />
              <p className="text-2xl text-purple-700">{stats.accepted}</p>
              <p className="text-sm text-gray-600">채택된 답변</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-indigo-100">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2">
              <ThumbsUp className="w-8 h-8 text-pink-500" />
              <p className="text-2xl text-pink-700">{stats.likesReceived}</p>
              <p className="text-sm text-gray-600">받은 좋아요</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 활동 기록 안내 */}
      <Card className="bg-indigo-50 border-indigo-200">
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-indigo-900">📋 활동 기록 증빙 안내</p>
            <ul className="text-xs text-indigo-700 space-y-1 ml-4">
              <li>• 이 화면을 캡처하여 담당 교사에게 제출하세요</li>
              <li>• 봉사시간은 교사가 검토 후 결정합니다</li>
              <li>• 질/답변의 질, 채택 여부 등이 평가 기준이 될 수 있습니다</li>
              <li>• 활동 내역은 실시간으로 기록됩니다</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* 활동 내역 */}
      <Card className="border-indigo-100">
        <CardHeader>
          <CardTitle>활동 내역</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {logs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              아직 활동 내역이 없습니다.
            </div>
          ) : (
            logs.map(log => (
              <div
                key={log.id}
                className="flex items-start gap-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
              >
                <div className="mt-0.5">{getLogIcon(log.type)}</div>
                <div className="flex-1">
                  <p className="text-sm">{getLogDescription(log)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(log.createdAt)}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {log.type === 'question' && '질문'}
                  {log.type === 'answer' && '답변'}
                  {log.type === 'accepted' && '채택'}
                </Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* 리더보드 버튼 - 관리자 전용 */}
      {user.isAdmin && (
        <>
          <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-600" />
                  <p className="text-sm">전체 사용자 순위표 보기</p>
                </div>
                <button
                  className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm"
                  onClick={() => setShowLeaderboard(!showLeaderboard)}
                >
                  {showLeaderboard ? '숨기기' : '보기'}
                </button>
              </div>
            </CardContent>
          </Card>

          {/* 리더보드 */}
          {showLeaderboard && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-yellow-500" />
                  <CardTitle>전체 사용자 순위표</CardTitle>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  점수 계산: 답변 1점 + 채택 5점 + 좋아요 2점 • 클릭하여 상세 활동 보기
                </p>
              </CardHeader>
              <CardContent>
                {allUserStats.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    아직 활동 내역이 없습니다.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="px-3 py-2 text-left">순위</th>
                          <th className="px-3 py-2 text-left">닉네임</th>
                          <th className="px-3 py-2 text-center">질문</th>
                          <th className="px-3 py-2 text-center">답변</th>
                          <th className="px-3 py-2 text-center">채택</th>
                          <th className="px-3 py-2 text-center">좋아요</th>
                          <th className="px-3 py-2 text-center">총점</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allUserStats.map((stat, index) => {
                          const isCurrentUser = stat.userId === user.id;
                          const rankIcon = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}위`;
                          
                          return (
                            <tr
                              key={stat.userId}
                              className={`border-b hover:bg-indigo-50 cursor-pointer transition-colors ${isCurrentUser ? 'bg-blue-50 font-semibold' : ''}`}
                              onClick={() => handleStudentClick(stat)}
                            >
                              <td className="px-3 py-3">
                                <span className="text-lg">{rankIcon}</span>
                              </td>
                              <td className="px-3 py-3">
                                {stat.nickname}
                                {isCurrentUser && (
                                  <Badge variant="outline" className="ml-2 text-xs">
                                    나
                                  </Badge>
                                )}
                              </td>
                              <td className="px-3 py-3 text-center text-blue-600">
                                {stat.questions}
                              </td>
                              <td className="px-3 py-3 text-center text-green-600">
                                {stat.answers}
                              </td>
                              <td className="px-3 py-3 text-center text-purple-600">
                                {stat.accepted}
                              </td>
                              <td className="px-3 py-3 text-center text-pink-600">
                                {stat.likesReceived}
                              </td>
                              <td className="px-3 py-3 text-center">
                                <Badge variant={index < 3 ? 'default' : 'secondary'}>
                                  {stat.totalScore}점
                                </Badge>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* 선택된 학생의 활동 내역 모달 */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="border-indigo-200 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <CardHeader className="border-b border-indigo-100 sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-600" />
                  <CardTitle>{selectedStudent.nickname}의 활동 내역</CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleStudentClose}
                  className="h-8 w-8 p-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              {/* 학생 통계 */}
              <div className="grid grid-cols-4 gap-2 mt-4">
                <div className="text-center">
                  <p className="text-2xl text-blue-600">{selectedStudent.questions}</p>
                  <p className="text-xs text-gray-600">질문</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl text-green-600">{selectedStudent.answers}</p>
                  <p className="text-xs text-gray-600">답변</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl text-purple-600">{selectedStudent.accepted}</p>
                  <p className="text-xs text-gray-600">채택</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl text-pink-600">{selectedStudent.likesReceived}</p>
                  <p className="text-xs text-gray-600">좋아요</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 pt-4">
              {selectedStudentLogs.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  아직 활동 내역이 없습니다.
                </div>
              ) : (
                selectedStudentLogs.map(log => (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                  >
                    <div className="mt-0.5">{getLogIcon(log.type)}</div>
                    <div className="flex-1">
                      <p className="text-sm">{getLogDescription(log)}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(log.createdAt)}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {log.type === 'question' && '질문'}
                      {log.type === 'answer' && '답변'}
                      {log.type === 'accepted' && '채택'}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* 전체 활동 내역 모달 */}
      {showAllActivities && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="border-indigo-200 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <CardHeader className="border-b border-indigo-100 sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between">
                <CardTitle>전체 활동 내역</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAllActivities(false)}
                  className="h-8 w-8 p-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 pt-4">
              {allActivities.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  아직 활동 내역이 없습니다.
                </div>
              ) : (
                allActivities.map(log => (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                  >
                    <div className="mt-0.5">{getLogIcon(log.type)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="default" className="text-xs">
                          {getUserNicknameForLog(log.userId)}
                        </Badge>
                      </div>
                      <p className="text-sm">{getLogDescription(log)}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(log.createdAt)}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {log.type === 'question' && '질문'}
                      {log.type === 'answer' && '답변'}
                      {log.type === 'accepted' && '채택'}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* 전체 활동 내역 버튼 - 관리자 전용 */}
      {user.isAdmin && (
        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-600" />
                <p className="text-sm">전체 활동 내역 보기</p>
              </div>
              <button
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm"
                onClick={() => {
                  loadAllActivities();
                  setShowAllActivities(true);
                }}
              >
                보기
              </button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}