import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { ensureUserProfile } from '../services/cloudGameService';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function formatAuthErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Giriş penceresi kapatıldı. İstediğin zaman tekrar deneyebilirsin.';
    case 'auth/popup-blocked':
      return 'Tarayıcı açılır pencereyi engelledi. Açılır pencerelere izin verip tekrar dene.';
    case 'auth/unauthorized-domain':
      return `Bu alan adı (${window.location.hostname}) Firebase yetkili alan adlarında tanımlı değil.`;
    case 'auth/operation-not-allowed':
      return 'Firebase konsolunda Google ile giriş sağlayıcısı etkin değil.';
    case 'auth/network-request-failed':
      return 'Ağ bağlantısı kurulamadı. İnternet bağlantını kontrol edip tekrar dene.';
    default:
      return code
        ? `Google ile giriş yapılamadı (${code}). Lütfen tekrar dene.`
        : 'Google ile giriş yapılamadı. Lütfen tekrar dene.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    void getRedirectResult(auth)
      .then((res) => {
        if (res?.user) {
          void ensureUserProfile(res.user).catch((err) => {
            console.error('Profil senkronizasyon hatası:', err);
          });
        }
      })
      .catch((err) => {
        console.error('Redirect giriş hatası:', err);
        setAuthError(formatAuthErrorMessage(err));
      });

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setAuthError(null);
        void ensureUserProfile(firebaseUser).catch((err) => {
          console.error('Profil senkronizasyon hatası:', err);
        });
      }
    });
    return unsubscribe;
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      void ensureUserProfile(result.user).catch((err) => {
        console.error('Profil senkronizasyon hatası:', err);
      });
      return result.user;
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/operation-not-supported-in-this-environment') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return null;
        } catch (redirectError: unknown) {
          setAuthError(formatAuthErrorMessage(redirectError));
          return null;
        }
      }
      setAuthError(formatAuthErrorMessage(error));
      return null;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async (): Promise<void> => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        signingIn,
        authError,
        clearAuthError,
        signInWithGoogle,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
