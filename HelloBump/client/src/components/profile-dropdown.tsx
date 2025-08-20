import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Pill, 
  Utensils, 
  Calendar, 
  Moon, 
  BookOpen, 
  Stethoscope, 
  Bot,
  LogOut,
  Activity
} from "lucide-react";

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
}

export default function ProfileDropdown({ isOpen, onClose, user }: ProfileDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { logout } = useAuth();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleLogout = () => {
    toast({
      title: "Logging out...",
      description: "See you soon!",
    });
    logout();
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  if (!isOpen) return null;

  return (
    <div 
      ref={dropdownRef}
      className="absolute right-0 top-14 z-50 slide-in"
      data-testid="profile-dropdown"
    >
      <Card className="w-56 shadow-lg border-0">
        <CardContent className="p-0">
          {/* User Info */}
          <div className="p-4 border-b border-gray-100">
            <p className="font-semibold" data-testid="user-name">
              {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'User'}
            </p>
            {user?.userType === 'patient' && user?.profile?.dueDate && (
              <p className="text-sm text-gray-500" data-testid="due-date">
                Due: {new Date(user.profile.dueDate).toLocaleDateString()}
              </p>
            )}
          </div>
          
          {/* Menu Items */}
          <div className="py-2">
            <Link to="/medications">
              <Button
                variant="ghost"
                className="w-full justify-start px-4 py-2 h-auto text-left hover:bg-gray-50"
                onClick={onClose}
                data-testid="link-medications"
              >
                <Pill className="text-primary-pink w-5 h-5 mr-3" />
                Medication Record
              </Button>
            </Link>

            <Link to="/diet">
              <Button
                variant="ghost"
                className="w-full justify-start px-4 py-2 h-auto text-left hover:bg-gray-50"
                onClick={onClose}
                data-testid="link-diet"
              >
                <Utensils className="text-primary-pink w-5 h-5 mr-3" />
                Diet Plan
              </Button>
            </Link>

            <Link to="/exercise">
              <Button
                variant="ghost"
                className="w-full justify-start px-4 py-2 h-auto text-left hover:bg-gray-50"
                onClick={onClose}
                data-testid="link-exercise"
              >
                <Activity className="text-primary-pink w-5 h-5 mr-3" />
                Exercise Plan
              </Button>
            </Link>

            <Link to="/sleep">
              <Button
                variant="ghost"
                className="w-full justify-start px-4 py-2 h-auto text-left hover:bg-gray-50"
                onClick={onClose}
                data-testid="link-sleep"
              >
                <Moon className="text-primary-pink w-5 h-5 mr-3" />
                Sleep Tracker
              </Button>
            </Link>

            <Link to="/diary">
              <Button
                variant="ghost"
                className="w-full justify-start px-4 py-2 h-auto text-left hover:bg-gray-50"
                onClick={onClose}
                data-testid="link-diary"
              >
                <BookOpen className="text-primary-pink w-5 h-5 mr-3" />
                Personal Diary
              </Button>
            </Link>

            <Link to="/messages">
              <Button
                variant="ghost"
                className="w-full justify-start px-4 py-2 h-auto text-left hover:bg-gray-50"
                onClick={onClose}
                data-testid="link-doctor-messages"
              >
                <Stethoscope className="text-primary-pink w-5 h-5 mr-3" />
                Doctor Messaging
              </Button>
            </Link>

            <Link to="/ai-chat">
              <Button
                variant="ghost"
                className="w-full justify-start px-4 py-2 h-auto text-left hover:bg-gray-50"
                onClick={onClose}
                data-testid="link-ai-assistant"
              >
                <Bot className="text-primary-pink w-5 h-5 mr-3" />
                AI Assistant (SuperMom)
              </Button>
            </Link>
          </div>

          {/* Logout */}
          <div className="border-t border-gray-100 pt-2 pb-2">
            <Button
              variant="ghost"
              className="w-full justify-start px-4 py-2 h-auto text-left hover:bg-red-50 text-red-600"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
