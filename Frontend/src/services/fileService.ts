// Centralized file service for handling file URLs with authentication

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class FileService {
  // Get file URL for viewing using authenticated proxy endpoint
  static getFileUrl(filename: string): string {
    if (!filename) return '';
    return `${API_BASE_URL}/api/v1/files/${filename}`;
  }

  // Get file URL for download (same as viewing for now)
  static getDownloadUrl(filename: string): string {
    return this.getFileUrl(filename);
  }

  // Open file in new window
  static openFile(filename: string): void {
    const url = this.getFileUrl(filename);
    if (url) {
      window.open(url, '_blank');
    }
  }

  // Download file
  static downloadFile(filename: string, originalName?: string): void {
    const url = this.getDownloadUrl(filename);
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.download = originalName || filename;
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}

export default FileService;
