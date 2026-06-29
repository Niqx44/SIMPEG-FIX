// Token refresh utility for automatic session renewal.
let refreshPromise: Promise<boolean> | null = null;

export class TokenRefreshManager {
  private static instance: TokenRefreshManager;
  private refreshInterval: NodeJS.Timeout | null = null;
  private isRefreshing = false;
  private isInitialized = false;

  private readonly handleVisibilityChange = () => {
    if (!document.hidden) {
      this.refreshTokenIfNeeded();
    }
  };

  private readonly handleWindowFocus = () => {
    this.refreshTokenIfNeeded();
  };

  static getInstance(): TokenRefreshManager {
    if (!TokenRefreshManager.instance) {
      TokenRefreshManager.instance = new TokenRefreshManager();
    }
    return TokenRefreshManager.instance;
  }

  // Start automatic token refresh
  startAutoRefresh(): void {
    this.stopAutoRefresh();

    this.refreshInterval = setInterval(async () => {
      await this.refreshTokenIfNeeded();
    }, 10 * 60 * 1000);
  }

  // Stop automatic token refresh
  stopAutoRefresh(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
  }

  // Refresh the cookie-backed access token if a refresh cookie is still valid.
  async refreshTokenIfNeeded(): Promise<void> {
    if (this.isRefreshing) {
      await refreshPromise;
      return;
    }

    try {
      this.isRefreshing = true;
      const refreshed = await this.manualRefresh();

      if (!refreshed) {
        this.stopAutoRefresh();
        this.handleSessionExpired();
      }
    } catch (error) {
      console.error('Auto refresh failed:', error);
      this.stopAutoRefresh();
    } finally {
      this.isRefreshing = false;
    }
  }

  // Manual refresh (can be called before API calls)
  async manualRefresh(): Promise<boolean> {
    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
          const response = await fetch(`${baseURL}/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          return response.ok;
        } catch (error) {
          console.error('Manual refresh failed:', error);
          return false;
        } finally {
          refreshPromise = null;
        }
      })();
    }

    return refreshPromise;
  }

  // Handle session expiration
  private handleSessionExpired(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user-session');
    sessionStorage.clear();
    window.location.href = '/auth/sign-in';
  }

  // Initialize auto refresh when user is authenticated
  initialize(): void {
    if (this.isInitialized) {
      this.startAutoRefresh();
      return;
    }

    this.isInitialized = true;
    this.startAutoRefresh();

    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('focus', this.handleWindowFocus);
  }

  // Cleanup when user logs out
  cleanup(): void {
    this.stopAutoRefresh();
    this.isRefreshing = false;

    if (this.isInitialized) {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
      window.removeEventListener('focus', this.handleWindowFocus);
      this.isInitialized = false;
    }
  }
}

// Export singleton instance
export const tokenRefreshManager = TokenRefreshManager.getInstance();
