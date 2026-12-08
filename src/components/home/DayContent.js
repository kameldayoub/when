import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import AnalogClock from '../clock/AnalogClock';
import TaskPill from '../tasks/TaskPill';
import { colors, fonts } from '../../theme';

// Reloj, botón para crear una tarea y lista correspondiente al día seleccionado.
export default function DayContent({
  width,
  clockSize,
  now,
  tasks,
  openTaskId,
  onAddTask,
  onToggleTask,
  onRemoveTask,
}) {
  return (
    <>
      <View style={[styles.clockWrap, { marginTop: width * 0.07 }]}>
        <AnalogClock size={clockSize} now={now} tasks={tasks} />
      </View>

      <TouchableOpacity style={styles.addButton} activeOpacity={0.8} onPress={onAddTask}>
        <View style={[styles.addBar, { width: 34, height: 6 }]} />
        <View style={[styles.addBar, { width: 5.5, height: 34, position: 'absolute' }]} />
      </TouchableOpacity>

      <View style={[styles.taskList, { paddingHorizontal: width * 0.17 }]}>
        {tasks.length === 0 ? (
          <Text style={styles.empty}>Sin tareas para este día</Text>
        ) : (
          tasks.map((task) => (
            <TaskPill
              key={task.id}
              task={task}
              expanded={openTaskId === task.id}
              onPress={() => onToggleTask(task.id)}
              onLongPress={() => onRemoveTask(task)}
            />
          ))
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  clockWrap: { alignItems: 'center' },
  addButton: {
    alignSelf: 'center',
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    marginBottom: 20,
  },
  addBar: { backgroundColor: colors.bordo, borderRadius: 4 },
  taskList: {
    paddingHorizontal: 34,
    alignSelf: 'center',
    paddingBottom: 60,
    width: 450,
  },
  empty: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.sandLight,
    opacity: 0.7,
    marginTop: 6,
  },
});
