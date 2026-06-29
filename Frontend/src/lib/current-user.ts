export interface CurrentUserData {
  id_pegawai?: number;
  nip?: string;
  roles?: string[];
  [key: string]: any;
}

export async function getCurrentUserProfile(): Promise<CurrentUserData | null> {
  try {
    const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
    const response = await fetch(`${baseURL}/profile`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return null;
    }

    const result = await response.json();
    return result?.data ?? null;
  } catch (error) {
    console.error('Failed to get current user profile:', error);
    return null;
  }
}
