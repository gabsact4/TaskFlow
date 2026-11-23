import React from 'react';
import { ScrollView, View, Text, Switch, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { accentOptions, colors } from '../theme';
import { Card } from '../components/ui';

export default function AppearanceScreen() {
  const { appearance, updateAppearance } = useApp();
  const dark = appearance.mode === 'dark';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 10 }}>TEMA</Text>
      <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primary + '18', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={dark ? 'moon' : 'sunny'} size={21} color={colors.primary} />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={{ color: colors.text, fontWeight: '700' }}>Modo escuro</Text>
          <Text style={{ color: colors.muted, fontSize: 12, marginTop: 3 }}>{dark ? 'Tema escuro ativado' : 'Tema claro ativado'}</Text>
        </View>
        <Switch value={dark} onValueChange={(value) => updateAppearance({ mode: value ? 'dark' : 'light' })} trackColor={{ false: colors.border, true: colors.primary }} />
      </Card>

      <Text style={{ color: colors.muted, fontSize: 13, marginTop: 20, marginBottom: 10 }}>COR DE DESTAQUE</Text>
      <Card>
        <Text style={{ color: colors.text, fontWeight: '700' }}>Personalize a identidade do TaskFlow</Text>
        <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>A cor escolhida aparece em botões, ícones e indicadores.</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 }}>
          {accentOptions.map((option) => {
            const selected = appearance.accent === option.id;
            return (
              <TouchableOpacity key={option.id} accessibilityRole="button" accessibilityLabel={`Selecionar cor ${option.id}`} accessibilityState={{ selected }} onPress={() => updateAppearance({ accent: option.id })} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: option.color, alignItems: 'center', justifyContent: 'center', borderWidth: selected ? 3 : 0, borderColor: colors.card }}>
                {selected ? <Ionicons name="checkmark" size={21} color="#fff" /> : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </Card>
    </ScrollView>
  );
}
