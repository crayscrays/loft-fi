import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface UserData {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: number;
  lastLogin: number;
}

interface AuthUser extends UserData {}

interface AuthContextType {
  user: AuthUser | null;
  userData: UserData | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  loginWithCredentials: (username: string, password: string) => Promise<void>;
  registerWithCredentials: (username: string, password: string, email?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_USERS_KEY = 'ich_local_users';
const LOCAL_SESSION_KEY = 'ich_local_session';

interface LocalUserRecord extends UserData {
  username: string;
  password: string;
}

const loadUsers = (): LocalUserRecord[] => {
  try {
    const stored = localStorage.getItem(LOCAL_USERS_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to load local users:', error);
    return [];
  }
};

const saveUsers = (users: LocalUserRecord[]) => {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Failed to save local users:', error);
  }
};

const loadSession = (): string | null => {
  try {
    return localStorage.getItem(LOCAL_SESSION_KEY);
  } catch {
    return null;
  }
};

const saveSession = (uid: string | null) => {
  try {
    if (uid) {
      localStorage.setItem(LOCAL_SESSION_KEY, uid);
    } else {
      localStorage.removeItem(LOCAL_SESSION_KEY);
    }
  } catch (error) {
    console.error('Failed to persist session:', error);
  }
};

const createUserRecord = (username: string, password: string, email?: string): LocalUserRecord => {
  const now = Date.now();
  return {
    uid: `local-${username}`,
    username,
    password,
    email: email ?? null,
    displayName: username,
    photoURL: null,
    createdAt: now,
    lastLogin: now,
  };
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<LocalUserRecord[]>(() => {
    const existing = loadUsers();
    if (existing.length === 0) {
      const defaultUser = createUserRecord('demo', 'demo-password', 'demo@example.com');
      saveUsers([defaultUser]);
      return [defaultUser];
    }
    return existing;
  });

  useEffect(() => {
    // Restore session from localStorage
    const restoreSession = () => {
      const sessionUid = loadSession();
      if (!sessionUid) {
        setLoading(false);
        return;
      }

      const currentUser = users.find(u => u.uid === sessionUid);
      if (!currentUser) {
        saveSession(null);
        setLoading(false);
        return;
      }

      const now = Date.now();
      const updatedUser = { ...currentUser, lastLogin: now };
      const updatedUsers = users.map(u => (u.uid === updatedUser.uid ? updatedUser : u));
      setUsers(updatedUsers);
      saveUsers(updatedUsers);

      setUser(updatedUser);
      setUserData(updatedUser);
      setLoading(false);
    };

    restoreSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  const loginWithCredentials = async (username: string, password: string) => {
    const trimmedUsername = username.trim().toLowerCase();
    if (!trimmedUsername || !password) {
      throw new Error('Username and password are required.');
    }

    const existingUser = users.find(u => u.username.toLowerCase() === trimmedUsername);
    if (!existingUser || existingUser.password !== password) {
      throw new Error('Invalid username or password.');
    }

    const now = Date.now();
    const updatedUser = { ...existingUser, lastLogin: now };
    const updatedUsers = users.map(u => (u.uid === updatedUser.uid ? updatedUser : u));
    setUsers(updatedUsers);
    saveUsers(updatedUsers);

    setUser(updatedUser);
    setUserData(updatedUser);
    saveSession(updatedUser.uid);
  };

  const registerWithCredentials = async (username: string, password: string, email?: string) => {
    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      throw new Error('Username and password are required.');
    }

    const existingUser = users.find(u => u.username.toLowerCase() === trimmedUsername.toLowerCase());
    if (existingUser) {
      throw new Error('Username already taken. Choose another one.');
    }

    const newUser = createUserRecord(trimmedUsername, password, email);
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    saveUsers(updatedUsers);

    setUser(newUser);
    setUserData(newUser);
    saveSession(newUser.uid);
  };

  const signInWithGoogle = async () => {
    throw new Error('Google sign-in is temporarily disabled. Please use username & password.');
  };

  const logout = async () => {
    setUser(null);
    setUserData(null);
    saveSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userData,
        loading,
        signInWithGoogle,
        loginWithCredentials,
        registerWithCredentials,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

