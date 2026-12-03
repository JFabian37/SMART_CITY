import { useCallback, useEffect, useRef, useState } from 'react';

function cameraErrorMessage(error) {
  switch (error?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return {
        titulo: 'Permiso de cámara denegado',
        detalle: 'Habilita la cámara desde el ícono de candado de la barra de direcciones y vuelve a intentarlo.',
      };
    case 'NotFoundError':
    case 'OverconstrainedError':
      return { titulo: 'No se encontró una cámara', detalle: 'Conecta una webcam o usa la pestaña «Subir imagen».' };
    case 'NotReadableError':
    case 'AbortError':
      return {
        titulo: 'La cámara está ocupada',
        detalle: 'Otra aplicación (Zoom, Meet, Teams…) la está usando. Ciérrala e intenta de nuevo.',
      };
    default:
      return { titulo: 'No se pudo iniciar la cámara', detalle: error?.message ?? 'Error desconocido.' };
  }
}

/**
 * Controla la webcam: idle → starting → active ⇄ paused, o error.
 * El <video> debe estar montado siempre para que el ref exista al iniciar.
 */
export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus('idle');
  }, []);

  const start = useCallback(async () => {
    setError(null);
    if (!window.isSecureContext) {
      setError({ titulo: 'Se necesita una conexión segura', detalle: 'La cámara solo funciona en HTTPS o en localhost.' });
      setStatus('error');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError({ titulo: 'Navegador no compatible', detalle: 'Tu navegador no permite usar la cámara. Prueba con Chrome, Edge o Firefox.' });
      setStatus('error');
      return;
    }

    setStatus('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();
      setStatus('active');
    } catch (err) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setError(cameraErrorMessage(err));
      setStatus('error');
    }
  }, []);

  const pause = useCallback(() => {
    videoRef.current?.pause();
    setStatus('paused');
  }, []);

  const resume = useCallback(async () => {
    await videoRef.current?.play();
    setStatus('active');
  }, []);

  useEffect(() => () => streamRef.current?.getTracks().forEach((track) => track.stop()), []);

  return { videoRef, status, error, start, stop, pause, resume };
}
