import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  Animated,
  useWindowDimensions,
  StatusBar as RNStatusBar,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import HomeBackground from '../components/home/HomeBackground';
import HomeHeader from '../components/home/HomeHeader';
import DayContent from '../components/home/DayContent';
import CalendarModal from '../components/calendar/CalendarModal';
import AddTaskModal from '../components/modals/AddTaskModal';
import { colors } from '../theme';
import useCurrentTime from '../hooks/useCurrentTime';
import usePersistedTasks from '../hooks/usePersistedTasks';
import useDayView from '../hooks/useDayView';
import useDayTransition from '../hooks/useDayTransition';
import useHomeGestures from '../hooks/useHomeGestures';

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();
  const now = useCurrentTime();
  const { tasks, setTasks } = usePersistedTasks();
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const {
    dayOffset,
    setDayOffset,
    viewDate,
    isToday,
    dayTasks,
    openTaskId,
    moveByDays,
    pickDay,
    toggleTask,
  } = useDayView(now, tasks);

  const { slide, fade, changeDay } = useDayTransition(width, moveByDays);
  const overlayOpen = calendarOpen || addModalOpen;
  const gestures = useHomeGestures({ overlayOpen, onDaySwipe: changeDay });
  const scrollY = useRef(new Animated.Value(0)).current;

  const clockSize = Math.min(width * 0.84, 340);
  const topPadding = (RNStatusBar.currentHeight || 24) + 20;
  const contentTranslateX = gestures.touchTranslateX;

  const removeTask = (task) => {
    Alert.alert('Eliminar tarea', `¿Eliminar "${task.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => setTasks((currentTasks) =>
          currentTasks.filter((currentTask) => currentTask.id !== task.id)
        ),
      },
    ]);
  };

  const addTask = (task) => {
    setTasks((currentTasks) => [...currentTasks, task]);
    setAddModalOpen(false);
  };

  return (
    <View
      style={styles.root}
      {...gestures.panHandlers}
      {...gestures.touchHandlers}
    >
      <StatusBar style="dark" />

      <Animated.ScrollView
        style={styles.flex}
        contentContainerStyle={{ minHeight: height, backgroundColor: colors.navy }}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        bounces={false}
        scrollEventThrottle={16}
        scrollEnabled={!overlayOpen}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        <HomeBackground width={width} scrollY={scrollY} />

        <View style={{ paddingTop: topPadding }}>
          <HomeHeader
            viewDate={viewDate}
            isToday={isToday}
            now={now}
            width={width}
            onOpenCalendar={() => setCalendarOpen(true)}
            onReturnToToday={() => setDayOffset(0)}
          />

          <Animated.View
            style={{
              opacity: fade,
              transform: [
                { translateX: slide },
                { translateX: contentTranslateX },
              ],
            }}
          >
            <DayContent
              width={width}
              clockSize={clockSize}
              now={now}
              tasks={dayTasks}
              openTaskId={openTaskId}
              onAddTask={() => setAddModalOpen(true)}
              onToggleTask={toggleTask}
              onRemoveTask={removeTask}
            />
          </Animated.View>
        </View>
      </Animated.ScrollView>

      <CalendarModal
        visible={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        today={now}
        offset={dayOffset}
        tasks={tasks}
        onPick={pickDay}
      />

      <AddTaskModal
        visible={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={addTask}
        initialDate={viewDate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  flex: { flex: 1 },
});
