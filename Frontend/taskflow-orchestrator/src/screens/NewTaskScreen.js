import React, { useState } from 'react';
import { ScrollView, Text, View, Alert } from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, PRIORITY, PRIORITY_ORDER, RECURRENCE, RECURRENCE_ORDER } from '../theme';
import { Field, Button, Chip } from '../components/ui';
import DatePickerField from '../components/DatePickerField';
import VoiceInputButton from '../components/VoiceInputButton';
import { suggestTags } from '../utils/smartFeatures';

const today = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; };

export default function NewTaskScreen({ route, navigation }) {
  const { visibleProjects, users, addTask } = useApp();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState([]);
  const [projectId, setProjectId] = useState(route.params?.projectId || (visibleProjects[0] && visibleProjects[0].id));
  const project = visibleProjects.find((p) => p.id === projectId);
  const [assigneeId, setAssigneeId] = useState(null);
  const [priority, setPriority] = useState('medium');
  const [plannedStartDate, setPlannedStartDate] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [recurrence, setRecurrence] = useState('none');
  const [recurrenceEndDate, setRecurrenceEndDate] = useState('');

  const candidates = users.filter((u) => u.active && project?.memberIds?.includes(u.id));

  const save = () => {
    if (!title.trim()) return Alert.alert('Atenção', 'Informe o título da tarefa.');
    if (!projectId) return Alert.alert('Atenção', 'Selecione um projeto.');
    const effort = estimatedHours.trim() ? Number(estimatedHours.replace(',', '.')) : null;
    if (effort !== null && (!Number.isFinite(effort) || effort < 0.25 || effort > 10000)) return Alert.alert('Estimativa inválida', 'Informe entre 0,25 e 10.000 horas.');
    if (plannedStartDate && dueDate && plannedStartDate > dueDate) return Alert.alert('Período inválido', 'O início planejado deve ser anterior ou igual ao prazo.');
    addTask({ title: title.trim(), description: description.trim(), tags, projectId, assigneeId, priority, plannedStartDate: plannedStartDate || null, estimatedHours: effort, dueDate: dueDate || null, recurrence, recurrenceEndDate: recurrenceEndDate || null })
      .then(() => navigation.goBack()).catch((e) => Alert.alert('Não foi possível criar a tarefa', e.message));
  };

  const Label = ({ children }) => <Text style={{ fontWeight: '600', marginBottom: 8, color: colors.text }}>{children}</Text>;
  const Wrap = ({ children }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>{children}</View>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}><View style={{ flex: 1 }}><Field label="Título" value={title} onChangeText={(value) => { setTitle(value); setTags(suggestTags(`${value} ${description}`)); }} placeholder="Ex.: Criar tela de perfil" /></View><VoiceInputButton label="Ditado" style={{ marginLeft: 8, marginBottom: 14 }} onTranscript={(text) => { const clean = text.replace(/^(criar|nova) tarefa\s*/i, ''); setTitle(clean); setTags(suggestTags(`${clean} ${description}`)); }} /></View>
      <Field label="Descrição" value={description} onChangeText={(value) => { setDescription(value); setTags(suggestTags(`${title} ${value}`)); }} multiline placeholder="Detalhes da tarefa" />
      <Label>Etiquetas inteligentes</Label>
      <Wrap>{['bug', 'design', 'frontend', 'backend', 'teste', 'documentação', 'reunião', 'urgente'].map((tag) => <View key={tag} style={{ marginBottom: 8 }}><Chip label={tag} active={tags.includes(tag)} onPress={() => setTags((current) => current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag])} /></View>)}</Wrap>

      <Label>Projeto</Label>
      <Wrap>
        {visibleProjects.map((p) => (
          <View key={p.id} style={{ marginBottom: 8 }}>
            <Chip label={p.name} active={projectId === p.id} color={p.color} onPress={() => { setProjectId(p.id); setAssigneeId(null); }} />
          </View>
        ))}
      </Wrap>

      <Label>Responsável</Label>
      <Wrap>
        {candidates.map((u) => (
          <View key={u.id} style={{ marginBottom: 8 }}>
            <Chip label={u.name.split(' ')[0]} active={assigneeId === u.id} onPress={() => setAssigneeId(assigneeId === u.id ? null : u.id)} />
          </View>
        ))}
      </Wrap>

      <Label>Prioridade</Label>
      <Wrap>
        {PRIORITY_ORDER.map((p) => (
          <View key={p} style={{ marginBottom: 8 }}>
            <Chip label={PRIORITY[p].label} color={PRIORITY[p].color} active={priority === p} onPress={() => setPriority(p)} />
          </View>
        ))}
      </Wrap>

      <DatePickerField label="Início planejado (opcional)" value={plannedStartDate} onChange={setPlannedStartDate} minDate={today()} placeholder="Sem início definido" />
      <Field label="Esforço estimado em horas (opcional)" value={estimatedHours} onChangeText={setEstimatedHours} keyboardType="decimal-pad" placeholder="Ex.: 6" />
      <DatePickerField label="Prazo" value={dueDate} onChange={setDueDate} minDate={plannedStartDate || today()} />
      <Label>Repetição</Label>
      <Wrap>
        {RECURRENCE_ORDER.map((value) => <View key={value} style={{ marginBottom: 8 }}><Chip label={RECURRENCE[value].label} active={recurrence === value} onPress={() => setRecurrence(value)} /></View>)}
      </Wrap>
      {recurrence !== 'none' ? <DatePickerField label="Repetir até (opcional)" value={recurrenceEndDate} onChange={setRecurrenceEndDate} minDate={today()} placeholder="Sem data final" /> : null}
      <Button title="Criar tarefa" icon="checkmark" onPress={save} />
    </ScrollView>
  );
}
