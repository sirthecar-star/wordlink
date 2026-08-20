import { useState, useEffect, useRef, useCallback } from 'react';

// Web Speech API 타입 정의
interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export interface UseSpeechRecognitionOptions {
  onResult?: (transcript: string) => void;
  lang?: string;
  autoSubmit?: boolean;
}

export function useSpeechRecognition({
  onResult,
  lang = 'ko-KR',
  autoSubmit = false,
}: UseSpeechRecognitionOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  useEffect(() => {
    const win = typeof window !== 'undefined' ? (window as unknown as IWindow) : null;
    const SpeechRecognition = win?.SpeechRecognition || win?.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = lang;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
        setTranscript('');
        setInterimTranscript('');
      };

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        let finalTrans = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            finalTrans += item[0].transcript;
          } else {
            currentInterim += item[0].transcript;
          }
        }

        if (finalTrans) {
          // 특수문자, 공백 정리 후 한글만 추출
          const cleaned = finalTrans.replace(/[^가-힣]/g, '').trim();
          setTranscript(cleaned);
          setInterimTranscript('');
          if (onResultRef.current && cleaned) {
            onResultRef.current(cleaned);
          }
        } else {
          setInterimTranscript(currentInterim.replace(/[^가-힣\s]/g, ''));
        }
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error === 'no-speech') {
          setError('음성이 감지되지 않았습니다. 다시 시도해 주세요.');
        } else if (event.error === 'not-allowed') {
          setError('마이크 권한이 차단되었습니다. 브라우저 설정에서 마이크를 허용해 주세요.');
        } else {
          setError(`음성 인식 오류: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn('SpeechRecognition initialization error:', err);
      setIsSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, [lang]);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError('현재 브라우저에서는 음성 인식을 지원하지 않습니다. Chrome 등을 사용해 주세요.');
      return;
    }
    if (!recognitionRef.current) return;

    try {
      setError(null);
      setTranscript('');
      setInterimTranscript('');
      recognitionRef.current.start();
    } catch {
      // 이미 시작된 경우 재시작
      try {
        recognitionRef.current.stop();
        setTimeout(() => {
          recognitionRef.current?.start();
        }, 150);
      } catch {
        // ignore
      }
    }
  }, [isSupported]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  }, []);

  return {
    isListening,
    transcript,
    interimTranscript,
    isSupported,
    error,
    startListening,
    stopListening,
    setTranscript
  };
}
