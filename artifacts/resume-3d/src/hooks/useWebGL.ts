import { useMemo } from 'react';

export function useWebGL(): boolean {
  return useMemo(() => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!ctx) return false;
      const gl = ctx as WebGLRenderingContext;
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
      return true;
    } catch {
      return false;
    }
  }, []);
}
