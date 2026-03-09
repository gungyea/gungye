import React from 'react';
import { User } from '../types';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Bell, User as UserIcon, LogOut, Settings } from 'lucide-react';
import { Logo } from './Logo';

interface HeaderProps {
  currentUser: User | null;
  unreadCount: number;
  onLogout: () => void;
  onShowNotifications: () => void;
  onShowSettings: () => void;
}

export function Header({ 
  currentUser, 
  unreadCount, 
  onLogout, 
  onShowNotifications,
  onShowSettings 
}: HeaderProps) {
  return (
    <header className="bg-indigo-900 border-b border-indigo-800 sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo className="w-10 h-10" />
          <h1 className="text-white font-bold">MeetHub</h1>
        </div>

        {currentUser && (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-white hover:bg-indigo-800"
              onClick={onShowNotifications}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <Badge 
                  className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-red-500"
                >
                  {unreadCount}
                </Badge>
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-indigo-800"
              onClick={onShowSettings}
            >
              <Settings className="w-5 h-5" />
            </Button>

            <div className="flex items-center gap-2 px-3 py-1 bg-indigo-800/50 rounded-full border border-indigo-600">
              <UserIcon className="w-4 h-4 text-white" />
              <span className="text-sm text-white">{currentUser.nickname}</span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-indigo-800"
              onClick={onLogout}
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}