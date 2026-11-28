import React, { useEffect, useRef, useState } from 'react';
import { Alert, Platform, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export default function VoiceInputButton({ onTranscript, label = 'Falar', style }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);

  useEffect(() => { onTranscriptRef.current = onTranscript; }, [onTranscript]);

  useEffect(() => () => {
    try { recognitionRef.current?.stop?.(); } catch {}
    recognitionRef.current?.subscriptions?.forEach((subscription) => subscription.remove());
  }, []);

  const start = async () => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') return;
      const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Recognition) {
        Alert.alert('Navegador incompatível', 'Use uma versão recente do Chrome ou Edge para ditar em português.');
        return;
      }
      const recognition = new Recognition();
      recognition.lang = 'pt-BR';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);
      recognition.onerror = () => { setListening(false); Alert.alert('Não foi possível ouvir', 'Verifique a permissão do microfone e tente novamente.'); };
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) onTranscriptRef.current(transcript);
      };
      recognitionRef.current = recognition;
      recognition.start();
      return;
    }

    try {
      recognitionRef.current?.subscriptions?.forEach((subscription) => subscription.remove());
      const { ExpoSpeechRecognitionModule } = await import('expo-speech-recognition');
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária', 'Permita o acesso ao microfone para usar o ditado.');
        return;
      }
      const subscriptions = [
        ExpoSpeechRecognitionModule.addListener('start', () => setListening(true)),
        ExpoSpeechRecognitionModule.addListener('end', () => setListening(false)),
        ExpoSpeechRecognitionModule.addListener('result', (event) => {
          const transcript = event.results?.[0]?.transcript?.trim();
          if (transcript) onTranscriptRef.current(transcript);
        }),
        ExpoSpeechRecognitionModule.addListener('error', (event) => {
          setListening(false);
          Alert.alert('Não foi possível ouvir', event.message || 'Verifique se o reconhecimento de voz está ativado no Android.');
        }),
      ];
      recognitionRef.current = { stop: () => ExpoSpeechRecognitionModule.stop(), subscriptions };
      ExpoSpeechRecognitionModule.start({ lang: 'pt-BR', interimResults: false, continuous: false });
    } catch {
      Alert.alert('Reconhecimento de voz indisponível', 'O ditado no Android requer a versão de desenvolvimento do TaskFlow. Instale o app Android atualizado, pois o Expo Go não inclui esse módulo.');
    }
  };

  const stop = () => {
    if (Platform.OS === 'web') recognitionRef.current?.stop?.();
    else recognitionRef.current?.stop?.();
  };

  return (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={listening ? 'Parar gravação' : label} onPress={listening ? stop : start} style={[{ minHeight: 42, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: listening ? colors.danger : colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }, style]}>
      <Ionicons name={listening ? 'mic' : 'mic-outline'} size={18} color={listening ? colors.danger : colors.primary} />
      <Text style={{ marginLeft: 6, color: colors.text, fontWeight: '700' }}>{listening ? 'Ouvindo…' : label}</Text>
    </TouchableOpacity>
  );
}
