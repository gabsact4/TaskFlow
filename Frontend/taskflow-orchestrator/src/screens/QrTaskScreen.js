import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import { Button, Card, Chip } from '../components/ui';
import { decodeTaskQr } from '../utils/qrTask';

export default function QrTaskScreen({ navigation }) {
  const { visibleProjects, addTask } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const [draft, setDraft] = useState(null);
  const [projectId, setProjectId] = useState(visibleProjects[0]?.id || null);
  const [saving, setSaving] = useState(false);

  const onBarcodeScanned = ({ data }) => {
    try {
      const parsed = decodeTaskQr(data);
      const chosenProject = visibleProjects.find((project) => project.id === parsed.projectId)?.id || visibleProjects[0]?.id || null;
      setProjectId(chosenProject);
      setDraft(parsed);
    } catch (error) {
      Alert.alert('QR Code inválido', error.message);
    }
  };

  const createTask = async () => {
    if (!draft) return;
    if (!projectId) return Alert.alert('Projeto necessário', 'Crie ou selecione um projeto antes de continuar.');
    setSaving(true);
    try {
      await addTask({ ...draft, projectId });
      Alert.alert('Tarefa criada', 'A tarefa foi adicionada ao projeto.', [{ text: 'Concluir', onPress: () => navigation.goBack() }]);
      setDraft(null);
    } catch (error) {
      Alert.alert('Não foi possível criar a tarefa', error.message);
    } finally { setSaving(false); }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: colors.muted, marginBottom: 12 }}>Leia um QR com o título da tarefa ou JSON como {`{"title":"Revisar API","projectId":1,"dueDate":"2026-11-25","priority":"high"}`}.</Text>
      {!draft ? permission?.granted ? (
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <CameraView
            style={{ height: 360, width: '100%' }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={draft ? undefined : onBarcodeScanned}
          />
          <Text style={{ color: colors.text, textAlign: 'center', padding: 12, fontWeight: '600' }}>Aponte a câmera para o QR Code</Text>
        </Card>
      ) : (
        <Card>
          <Text style={{ color: colors.text, fontWeight: '700', marginBottom: 8 }}>A câmera é necessária para ler QR Codes.</Text>
          <Button title={permission?.canAskAgain === false ? 'Permitir câmera nas configurações' : 'Permitir acesso à câmera'} icon="camera-outline" onPress={requestPermission} />
        </Card>
      ) : (
        <>
          <Card>
            <Text style={{ color: colors.muted, fontSize: 12 }}>TÍTULO</Text>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginTop: 4 }}>{draft.title}</Text>
            {draft.description ? <Text style={{ color: colors.muted, marginTop: 8 }}>{draft.description}</Text> : null}
            <Text style={{ color: colors.muted, marginTop: 10 }}>Prioridade: {draft.priority}{draft.dueDate ? ` · Prazo: ${draft.dueDate}` : ''}</Text>
          </Card>
          <Text style={{ color: colors.text, fontWeight: '700', marginBottom: 8 }}>Escolha o projeto</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{visibleProjects.map((project) => <Chip key={project.id} label={project.name} active={project.id === projectId} onPress={() => setProjectId(project.id)} />)}</View>
          <Button title={saving ? 'Criando…' : 'Criar tarefa'} icon="add-circle-outline" onPress={createTask} disabled={saving || !visibleProjects.length} style={{ marginTop: 12 }} />
          <Button title="Ler outro QR Code" variant="outline" onPress={() => setDraft(null)} style={{ marginTop: 8 }} />
        </>
      )}
    </ScrollView>
  );
}
