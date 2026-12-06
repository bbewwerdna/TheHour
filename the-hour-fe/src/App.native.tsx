import { useState } from 'react'
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { TODAY, TODAY_LABEL, UPCOMING_DAYS, toHappyHour, type HappyHour, type Status } from './data/happyHours'

type Tab = 'today' | 'upcoming'
type ViewMode = 'list' | 'map'

interface Section {
  title: string
  dot: Status
  items: HappyHour[]
}

const statusColor: Record<Status, string> = {
  now: '#38d8a8',
  soon: '#ffd166',
  later: '#8493ae',
}

export default function App() {
  const [tab, setTab] = useState<Tab>('today')
  const [view, setView] = useState<ViewMode>('list')
  const [dayIndex, setDayIndex] = useState(0)
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null)

  const isToday = tab === 'today'
  const day = UPCOMING_DAYS[dayIndex]
  const hours = (isToday ? TODAY : day.listings).map(toHappyHour)
  const selected = hours.find((hour) => hour.venue === selectedVenue) ?? hours[0]
  const liveHours = hours.filter((hour) => hour.status !== 'later')
  const laterHours = hours.filter((hour) => hour.status === 'later')

  const sections: Section[] = isToday
    ? [
        { title: 'Happening now', dot: 'now', items: liveHours },
        { title: 'Later today', dot: 'later', items: laterHours },
      ]
    : [{ title: day.full, dot: 'soon', items: hours }]

  const changeTab = (next: Tab) => {
    setTab(next)
    setSelectedVenue(null)
  }

  const changeDay = (index: number) => {
    setDayIndex(index)
    setSelectedVenue(null)
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.appTitle}>Happy Hour Finder</Text>
            <Text style={styles.location}>⌖ Midtown, Houston</Text>
          </View>
          <View style={styles.accountButton}><Text style={styles.accountText}>●</Text></View>
        </View>

        <View style={styles.tabs}>
          <Pressable style={[styles.tab, isToday && styles.activeTab]} onPress={() => changeTab('today')}>
            <Text style={[styles.tabText, isToday && styles.activeTabText]}>Today</Text>
          </Pressable>
          <Pressable style={[styles.tab, !isToday && styles.activeTab]} onPress={() => changeTab('upcoming')}>
            <Text style={[styles.tabText, !isToday && styles.activeTabText]}>Upcoming</Text>
          </Pressable>
        </View>

        {!isToday && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayPicker}>
            {UPCOMING_DAYS.map((item, index) => (
              <Pressable
                key={item.full}
                style={[styles.day, index === dayIndex && styles.activeDay]}
                onPress={() => changeDay(index)}
              >
                <Text style={[styles.dayLabel, index === dayIndex && styles.activeDayText]}>{item.label}</Text>
                <Text style={[styles.dayNumber, index === dayIndex && styles.activeDayText]}>{item.num}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <View style={styles.summaryBar}>
          <View style={styles.summaryCopy}>
            <Text style={styles.date}>{isToday ? TODAY_LABEL : day.full}</Text>
            <Text style={styles.count}>
              {isToday
                ? `${liveHours.length} happening now · ${laterHours.length} later tonight`
                : `${hours.length} happy hours that day`}
            </Text>
          </View>
          <View style={styles.viewToggle}>
            <Pressable style={[styles.viewButton, view === 'list' && styles.activeView]} onPress={() => setView('list')}>
              <Text style={[styles.viewButtonText, view === 'list' && styles.activeViewText]}>List</Text>
            </Pressable>
            <Pressable style={[styles.viewButton, view === 'map' && styles.activeView]} onPress={() => setView('map')}>
              <Text style={[styles.viewButtonText, view === 'map' && styles.activeViewText]}>Map</Text>
            </Pressable>
          </View>
        </View>

        {view === 'list' ? (
          <View style={styles.list}>
            {sections.map((section) => (
              <View key={section.title} style={styles.section}>
                <View style={styles.sectionHeading}>
                  <View style={[styles.dot, { backgroundColor: statusColor[section.dot] }]} />
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  <Text style={styles.sectionCount}>{section.items.length}</Text>
                </View>
                {section.items.map((hour) => (
                  <View style={styles.card} key={hour.venue}>
                    {renderHappyHour(hour)}
                  </View>
                ))}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.map}>
            <View style={styles.mapGrid} />
            {hours.map((hour) => (
              <Pressable
                key={hour.venue}
                accessibilityLabel={hour.name}
                style={[
                  styles.pin,
                  { left: `${hour.x}%`, top: `${hour.y}%` },
                  hour.venue === selected?.venue && styles.selectedPin,
                ]}
                onPress={() => setSelectedVenue(hour.venue)}
              >
                <View style={[styles.mapPinDot, { backgroundColor: statusColor[hour.status] }]} />
              </Pressable>
            ))}
            {selected && (
              <View style={styles.mapCard}>{renderHappyHour(selected, true)}</View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

function renderHappyHour(hour: HappyHour, showDeals = false) {
  return (
    <>
      <View style={styles.cardTop}>
        <View style={styles.cardTitles}>
          <Text style={styles.venueName}>{hour.name}</Text>
          <Text style={styles.meta}>{hour.meta}</Text>
        </View>
        <View style={[styles.pill, styles[`pill${hour.status}`]]}>
          <Text style={styles.pillText}>{hour.pill}</Text>
        </View>
      </View>
      <Text style={styles.time}>◷  {hour.time}{showDeals ? ` · ${hour.deals.join(' · ')}` : ''}</Text>
      {!showDeals && (
        <View style={styles.deals}>
          {hour.deals.map((deal) => <Text style={styles.deal} key={deal}>{deal}</Text>)}
        </View>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#17191f' },
  page: { padding: 16, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  appTitle: { color: '#f6f7fb', fontSize: 22, fontWeight: '700' },
  location: { color: '#99a3b7', fontSize: 13, marginTop: 5 },
  accountButton: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: '#272c38' },
  accountText: { color: '#cbd3e3', fontSize: 12 },
  tabs: { flexDirection: 'row', backgroundColor: '#222630', borderRadius: 10, padding: 4, marginBottom: 16 },
  tab: { flex: 1, alignItems: 'center', borderRadius: 8, paddingVertical: 10 },
  activeTab: { backgroundColor: '#343a49' },
  tabText: { color: '#919bad', fontWeight: '600' },
  activeTabText: { color: '#ffffff' },
  dayPicker: { gap: 8, paddingBottom: 16 },
  day: { width: 58, height: 64, borderRadius: 10, borderWidth: 1, borderColor: '#303543', alignItems: 'center', justifyContent: 'center' },
  activeDay: { backgroundColor: '#ffd166', borderColor: '#ffd166' },
  dayLabel: { color: '#99a3b7', fontSize: 12 },
  dayNumber: { color: '#f6f7fb', fontSize: 18, fontWeight: '700', marginTop: 2 },
  activeDayText: { color: '#1d1f26' },
  summaryBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  summaryCopy: { flex: 1, paddingRight: 8 },
  date: { color: '#f6f7fb', fontSize: 16, fontWeight: '700' },
  count: { color: '#929db1', fontSize: 12, marginTop: 4 },
  viewToggle: { flexDirection: 'row', backgroundColor: '#222630', borderRadius: 8, padding: 3 },
  viewButton: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 6 },
  activeView: { backgroundColor: '#3b4253' },
  viewButtonText: { color: '#929db1', fontSize: 12 },
  activeViewText: { color: '#ffffff', fontWeight: '700' },
  list: { gap: 18 },
  section: { gap: 10 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  sectionTitle: { flex: 1, color: '#f6f7fb', fontWeight: '700' },
  sectionCount: { color: '#929db1', fontSize: 12 },
  card: { backgroundColor: '#242731', borderRadius: 12, borderWidth: 1, borderColor: '#303441', padding: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  cardTitles: { flex: 1 },
  venueName: { color: '#f6f7fb', fontSize: 17, fontWeight: '700' },
  meta: { color: '#929db1', fontSize: 12, marginTop: 4 },
  pill: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 5, backgroundColor: '#343a49' },
  pillnow: { backgroundColor: '#195846' },
  pillsoon: { backgroundColor: '#604f2d' },
  pilllater: { backgroundColor: '#343a49' },
  pillText: { color: '#dfe5ef', fontSize: 10 },
  time: { color: '#cbd3e3', fontSize: 13, marginTop: 12 },
  deals: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 12 },
  deal: { color: '#ffd166', backgroundColor: '#34312a', borderRadius: 6, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 5, fontSize: 12 },
  map: { height: 520, overflow: 'hidden', backgroundColor: '#202735', borderRadius: 12 },
  mapGrid: { ...StyleSheet.absoluteFill, opacity: 0.25, borderTopWidth: 50, borderLeftWidth: 80, borderColor: '#303849' },
  pin: { position: 'absolute', width: 34, height: 34, marginLeft: -17, marginTop: -17, borderRadius: 17, backgroundColor: '#343c4d', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#17191f' },
  selectedPin: { borderColor: '#ffffff' },
  mapPinDot: { width: 12, height: 12, borderRadius: 6 },
  mapCard: { position: 'absolute', left: 12, right: 12, bottom: 12, backgroundColor: '#242731', borderRadius: 12, borderWidth: 1, borderColor: '#303441', padding: 14 },
})
