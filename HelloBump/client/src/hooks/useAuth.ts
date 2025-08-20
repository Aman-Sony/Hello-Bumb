import { useState, useEffect } from "react";

interface DummyUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImageUrl: string;
  userType: "patient" | "bystander";
  profile?: any;
}

export function useAuth() {
  const [user, setUser] = useState<DummyUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for logged in user
    const savedUser = localStorage.getItem("dummyUser");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = (username: string, password: string): boolean => {
    // Simple dummy validation - accept any username/password
    if (username && password) {
      const dummyUser: DummyUser = {
        id: "dummy-user-1",
        firstName: username.charAt(0).toUpperCase() + username.slice(1),
        lastName: "User",
        email: `${username}@example.com`,
        profileImageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
        userType: "patient",
        profile: {
          pregnancyWeeks: 24,
          dueDate: new Date(Date.now() + 16 * 7 * 24 * 60 * 60 * 1000).toISOString(),
          currentWeight: 65,
          expectedWeightGain: 12,
          lifestyle: {
            exerciseFrequency: "moderate",
            sleepHours: 8,
            dietPreferences: ["healthy", "organic"]
          }
        }
      };
      
      localStorage.setItem("dummyUser", JSON.stringify(dummyUser));
      setUser(dummyUser);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem("dummyUser");
    setUser(null);
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
  };
}
