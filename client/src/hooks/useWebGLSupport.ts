import { useState, useEffect } from 'react';

export function useWebGLSupport() {
  const [isSupported, setIsSupported] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const webgl2 = canvas.getContext('webgl2');
      const webgl = canvas.getContext('webgl');
      const experimental = canvas.getContext('experimental-webgl');
      
      const hasWebGL = !!(webgl2 || webgl || experimental);
      
      console.log('[WebGL] Support check:', {
        webgl2: !!webgl2,
        webgl: !!webgl,
        experimental: !!experimental,
        overall: hasWebGL
      });
      
      setIsSupported(hasWebGL);
    } catch (error) {
      console.error('[WebGL] Detection failed:', error);
      setIsSupported(false);
    }
  }, []);

  return isSupported;
}