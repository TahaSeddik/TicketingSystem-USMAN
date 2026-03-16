import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Card, Typography, Spin, Alert, Button } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const INTRANET_PORTAL_URL =
  import.meta.env.VITE_INTRANET_PORTAL_URL || 'https://edp.ali-sons.com/pages/reroute/legaldeskdev';

const MAX_REDIRECT_ATTEMPTS = 3;
const REDIRECT_KEY = 'auth_redirect_count';
const REDIRECT_TIME_KEY = 'auth_redirect_time';

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginWithToken } = useAuth();
  const [authenticating, setAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasAttempted = useRef(false);

  // Store loginWithToken in a ref to avoid triggering useEffect on re-renders
  const loginWithTokenRef = useRef(loginWithToken);
  loginWithTokenRef.current = loginWithToken;

  const redirectToPortal = useCallback(() => {
    // Track redirect attempts to prevent infinite loops
    const now = Date.now();
    const lastRedirectTime = parseInt(sessionStorage.getItem(REDIRECT_TIME_KEY) || '0', 10);
    let count = parseInt(sessionStorage.getItem(REDIRECT_KEY) || '0', 10);

    // Reset counter if last redirect was more than 60 seconds ago
    if (now - lastRedirectTime > 60000) {
      count = 0;
    }

    count++;
    sessionStorage.setItem(REDIRECT_KEY, count.toString());
    sessionStorage.setItem(REDIRECT_TIME_KEY, now.toString());

    if (count > MAX_REDIRECT_ATTEMPTS) {
      setError('Unable to authenticate. Please contact IT Support.');
      setAuthenticating(false);
      return;
    }

    window.location.href = INTRANET_PORTAL_URL;
  }, []);

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      redirectToPortal();
      return;
    }

    if (hasAttempted.current) return;
    hasAttempted.current = true;
    setAuthenticating(true);

    loginWithTokenRef.current(token).then((success) => {
      if (success) {
        // Clear redirect counter on successful login
        sessionStorage.removeItem(REDIRECT_KEY);
        sessionStorage.removeItem(REDIRECT_TIME_KEY);
        navigate('/tickets', { replace: true });
      } else {
        redirectToPortal();
      }
    });
    // Only re-run when the URL search params actually change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, navigate, redirectToPortal]);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Card
        style={{
          width: 400,
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          borderRadius: 8,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={2} style={{ marginBottom: 8, color: '#1890ff' }}>
            LegalDesk
          </Title>
          <Text type="secondary">Support Ticketing System</Text>
        </div>

        {authenticating && !error && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <Spin size="large" />
            <div style={{ marginTop: 16 }}>
              <Text>Authenticating...</Text>
            </div>
          </div>
        )}

        {error && (
          <>
            <Alert
              message="Authentication Failed"
              description={error}
              type="error"
              showIcon
              style={{ marginBottom: 24 }}
            />
            <Button
              type="primary"
              block
              onClick={() => {
                sessionStorage.removeItem(REDIRECT_KEY);
                sessionStorage.removeItem(REDIRECT_TIME_KEY);
                window.location.href = INTRANET_PORTAL_URL;
              }}
            >
              Try Again
            </Button>
          </>
        )}

        {!error && !authenticating && (
          <div style={{ textAlign: 'center' }}>
            <Text type="secondary">Redirecting to Intranet portal...</Text>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Contact IT Support if you need access
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default AuthPage;
