import React, { useEffect, useRef, useState } from 'react';
import { Alert, Platform, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export default function VoiceInputButton({ onTranscript, label = 'Falar', style }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => () => { try { recognitionRef.current?.stop(); } catch {} }, []);

  const start = () => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      Alert.alert('Voz indisponível', 'A entrada por voz está disponível na versão web em navegadores compatíveis.');
      return;
    }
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
      if (transcript) onTranscript(transcript);
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={listening ? 'Parar gravação' : label} onPress={listening ? () => recognitionRef.current?.stop() : start} style={[{ minHeight: 42, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: listening ? colors.danger : colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }, style]}>
      <Ionicons name={listening ? 'mic' : 'mic-outline'} size={18} color={listening ? colors.danger : colors.primary} />
      <Text style={{ marginLeft: 6, color: colors.text, fontWeight: '700' }}>{listening ? 'Ouvindo…' : label}</Text>
    </TouchableOpacity>
  );
}
