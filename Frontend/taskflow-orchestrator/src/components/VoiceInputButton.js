import React, { useEffect, useRef, useState } from 'react';
import { Alert, Platform, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { requireOptionalNativeModule } from 'expo-modules-core';
import { colors } from '../theme';

export default function VoiceInputButton({ onTranscript, label = 'Falar', style }) {
  const [listening, setListening] = useState(false);
  const [feedback, setFeedback] = useState('');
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
        setFeedback('Ditado por voz não disponível neste navegador. Use Chrome ou Edge atualizados.');
        return;
      }
      if (!window.isSecureContext) {
        setFeedback('O navegador bloqueia o microfone nesta conexão. Abra o TaskFlow por localhost ou HTTPS.');
        return;
      }
      setFeedback('');
      try {
        const recognition = new Recognition();
        recognition.lang = 'pt-BR';
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        recognition.onstart = () => { setListening(true); setFeedback('Fale agora em português.'); };
        recognition.onend = () => setListening(false);
        recognition.onerror = (event) => {
          setListening(false);
          const messages = {
            'not-allowed': 'Permita o acesso ao microfone nas configurações do navegador.',
            'service-not-allowed': 'O serviço de reconhecimento de voz foi bloqueado pelo navegador.',
            'audio-capture': 'Nenhum microfone disponível. Conecte ou habilite um microfone.',
            network: 'O reconhecimento de voz não conseguiu acessar o serviço de áudio. Verifique a conexão e tente novamente.',
            'language-not-supported': 'O reconhecimento em português não está disponível neste navegador.',
            'no-speech': 'Não detectei fala. Toque no microfone e tente falar mais perto.',
          };
          setFeedback(messages[event.error] || `Falha no microfone (${event.error || 'desconhecida'}). Verifique a permissão e tente novamente.`);
        };
        recognition.onresult = (event) => {
          const transcript = Array.from(event.results || [])
            .slice(event.resultIndex || 0)
            .map((result) => result?.[0]?.transcript || '')
            .join(' ')
            .trim();
          if (transcript) {
            onTranscriptRef.current(transcript);
            setFeedback(`Reconhecido: “${transcript}”`);
          } else setFeedback('Não consegui entender. Tente falar novamente.');
        };
        recognitionRef.current = recognition;
        recognition.start();
      } catch (error) {
        setListening(false);
        setFeedback(error?.name === 'InvalidStateError'
          ? 'O microfone já está ativo. Aguarde um instante e tente novamente.'
          : 'Não consegui iniciar o microfone. Confira a permissão do navegador.');
      }
      return;
    }

    const isExpoGo = Constants.executionEnvironment === 'storeClient' || Constants.appOwnership === 'expo';
    if (isExpoGo) {
      setFeedback('O Expo Go não inclui reconhecimento de voz. Instale o APK de desenvolvimento do TaskFlow para usar o microfone no Android.');
      return;
    }

    // This package calls requireNativeModule at import time. Older development
    // builds may not contain the native module even when the JS package does.
    if (!requireOptionalNativeModule('ExpoSpeechRecognition')) {
      setFeedback('Este APK não inclui o módulo de voz. Gere e instale um novo APK de desenvolvimento do TaskFlow para habilitar o ditado.');
      return;
    }

    try {
      setFeedback('');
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
    } catch (error) {
      setListening(false);
      const message = error?.message?.includes('Cannot find native module')
        ? 'Este app não contém o módulo de voz. No Android, instale o APK de desenvolvimento; o Expo Go não oferece esse recurso.'
        : error?.message || 'Verifique a permissão do microfone e se o reconhecimento de voz está ativado no Android.';
      setFeedback(message);
    }
  };

  const stop = () => {
    if (Platform.OS === 'web') recognitionRef.current?.stop?.();
    else recognitionRef.current?.stop?.();
  };

  return (
    <View style={{ alignItems: 'center' }}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={listening ? 'Parar gravação' : label} onPress={listening ? stop : start} style={[{ minHeight: 42, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: listening ? colors.danger : colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }, style]}>
        <Ionicons name={listening ? 'mic' : 'mic-outline'} size={18} color={listening ? colors.danger : colors.primary} />
        <Text style={{ marginLeft: 6, color: colors.text, fontWeight: '700' }}>{listening ? 'Ouvindo…' : label}</Text>
      </TouchableOpacity>
      {feedback ? <Text accessibilityLiveRegion="polite" style={{ color: feedback.startsWith('Reconhecido:') ? colors.success : colors.muted, fontSize: 11, lineHeight: 15, marginTop: 4, maxWidth: 260, textAlign: 'center' }}>{feedback}</Text> : null}
    </View>
  );
}
