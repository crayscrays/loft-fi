import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle, LogIn, UserPlus } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function LoginScreen() {
  const { loading, loginWithCredentials, registerWithCredentials, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await loginWithCredentials(username, password);
      } else {
        await registerWithCredentials(username, password, email || undefined);
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err?.message ?? 'Unable to authenticate. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMode = () => {
    setMode(prev => (prev === 'login' ? 'register' : 'login'));
    setError(null);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-card rounded-lg shadow-lg p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bungee mb-2">Isometric Critter Haven</h1>
          <p className="text-muted-foreground">
            Build and decorate your cozy space for adorable critters!
          </p>
        </div>

        <div className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            <div className="text-left space-y-1.5">
              <label className="text-sm font-medium">Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Enter a username"
                autoComplete="username"
              />
            </div>

            {mode === 'register' && (
              <div className="text-left space-y-1.5">
                <label className="text-sm font-medium">Email (optional)</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="name@example.com"
                  type="email"
                  autoComplete="email"
                />
              </div>
            )}

            <div className="text-left space-y-1.5">
              <label className="text-sm font-medium">Password</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Enter a password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={loading || submitting || !username || !password}
            className="w-full h-12 text-base font-bungee"
            size="lg"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {mode === 'login' ? 'Signing in...' : 'Creating account...'}
              </>
            ) : (
              <>
                {mode === 'login' ? (
                  <>
                    <LogIn className="w-5 h-5 mr-2" />
                    Sign in
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5 mr-2" />
                    Create account
                  </>
                )}
              </>
            )}
          </Button>

          <button
            onClick={toggleMode}
            type="button"
            className="w-full text-sm text-primary underline-offset-4 hover:underline"
          >
            {mode === 'login'
              ? "Need an account? Register instead."
              : "Already registered? Sign in instead."}
          </button>

          <div className="pt-4 border-t border-border text-center text-xs text-muted-foreground space-y-2">
            <p>
              Google sign-in is temporarily disabled while we work through quota limits.
            </p>
            <Button
              onClick={async () => {
                try {
                  await signInWithGoogle();
                } catch (err: any) {
                  setError(err?.message ?? 'Google sign-in is unavailable right now.');
                }
              }}
              variant="outline"
              className="w-full h-11 text-xs"
              disabled
            >
              Google Sign-In (unavailable)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

